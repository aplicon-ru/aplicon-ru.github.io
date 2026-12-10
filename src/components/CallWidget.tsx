"use client";

/**
 * Виджет связи с сайта.
 *
 * В рабочее время — звонок через браузер (WebRTC → Asterisk vats.aplicon.ru → аппарат 101).
 * В нерабочее — звонок запрещён: виджет показывает форму «оставьте номер», чтобы мы знали,
 * куда перезванивать. Режим линии берётся с https://vats.aplicon.ru/api/state (тот же
 * источник, что и у коммутатора), поэтому кнопка «позвонить» не появляется, когда офис закрыт.
 *
 * Пароль WebRTC-учётки приходит из GitHub Actions secret (NEXT_PUBLIC_VATS_PASS) и виден
 * в собранном JS — это осознанный компромисс: учётка урезана до «позвонить в офис».
 */

import { useCallback, useEffect, useRef, useState } from "react";

type Phase = "idle" | "connecting" | "calling" | "talk" | "error";

const WS_SERVER = process.env.NEXT_PUBLIC_VATS_WS ?? "wss://vats.aplicon.ru/ws";
const WEB_AOR = process.env.NEXT_PUBLIC_VATS_AOR ?? "sip:web@vats.aplicon.ru";
const WEB_PASS = process.env.NEXT_PUBLIC_VATS_PASS ?? "";
const DESTINATION = process.env.NEXT_PUBLIC_VATS_DEST ?? "sip:office@vats.aplicon.ru";
const API = process.env.NEXT_PUBLIC_VATS_API ?? "https://vats.aplicon.ru";

type Line = { open: boolean; next_open_text: string | null; phone: string | null };

const LABEL: Record<Phase, string> = {
  idle: "Позвонить",
  connecting: "Подключаемся…",
  calling: "Звоним в офис…",
  talk: "Разговор",
  error: "Позвонить",
};

function humanError(err: unknown): string {
  const name = (err as { name?: string })?.name ?? "";
  const text = String((err as Error)?.message ?? err);
  if (name === "NotAllowedError" || /permission|denied/i.test(text)) {
    return "Браузер не дал доступ к микрофону. Разрешите его в настройках сайта и попробуйте снова.";
  }
  if (name === "NotFoundError" || /device/i.test(text)) {
    return "Микрофон не найден. Оставьте номер — перезвоним.";
  }
  if (/connect|websocket|network/i.test(text)) {
    return "Не удалось связаться с телефонией. Попробуйте ещё раз или оставьте номер.";
  }
  return "Не получилось начать звонок. Попробуйте ещё раз или оставьте номер.";
}

export default function CallWidget({ phone }: { phone?: string }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [note, setNote] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [open, setOpen] = useState(false);
  const [supported, setSupported] = useState(true);

  // режим линии
  const [line, setLine] = useState<Line | null>(null);
  const closed = line ? !line.open : false;
  const tel = line?.phone || phone || "";

  // форма
  const [view, setView] = useState<"call" | "form">("call");
  const [fName, setFName] = useState("");
  const [fPhone, setFPhone] = useState("");
  const [fComment, setFComment] = useState("");
  const [honey, setHoney] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [formErr, setFormErr] = useState("");
  const [consent, setConsent] = useState(false);

  const userRef = useRef<{ hangup: () => Promise<void>; disconnect: () => Promise<void> } | null>(null);
  const closingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setSupported(window.isSecureContext && typeof RTCPeerConnection !== "undefined");
  }, []);

  // режим линии: спрашиваем при загрузке и при каждом открытии панели
  const loadLine = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/state`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as Line;
      setLine(data);
      if (!data.open) setView("form");
    } catch {
      /* нет связи с API — ведём себя как обычно, звонок не блокируем */
    }
  }, []);

  useEffect(() => {
    void loadLine();
  }, [loadLine]);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setSeconds(0);
  }, []);

  const teardown = useCallback(async () => {
    closingRef.current = true;
    stopTimer();
    const user = userRef.current;
    userRef.current = null;
    if (user) {
      try {
        await user.disconnect();
      } catch {
        /* уже отключены */
      }
    }
  }, [stopTimer]);

  const finish = useCallback(
    (message: string) => {
      setNote(message);
      setPhase("idle");
      void teardown();
    },
    [teardown],
  );

  const hangUp = useCallback(async () => {
    const user = userRef.current;
    if (user) {
      try {
        await user.hangup();
      } catch {
        /* сессия уже закрыта */
      }
    }
    finish("Звонок завершён");
  }, [finish]);

  const start = useCallback(async () => {
    if (closed) {
      setView("form");
      return;
    }
    setOpen(true);
    setNote("");
    closingRef.current = false;
    setPhase("connecting");

    try {
      const { Web } = await import("sip.js");
      const audio = new Audio();
      audio.autoplay = true;
      audio.setAttribute("playsinline", "true");

      // ICE: публичный STUN как запасной путь и наш TURN для строгого NAT.
      // TURN-креды одноразовые (HMAC от секрета coturn), их выдаёт /api/turn.
      const iceServers: RTCIceServer[] = [{ urls: "stun:stun.l.google.com:19302" }];
      try {
        const turnRes = await fetch(`${API}/api/turn`, { cache: "no-store" });
        if (turnRes.ok) {
          const turn = (await turnRes.json()) as { urls?: string[]; username?: string; credential?: string };
          if (turn.urls?.length && turn.username && turn.credential) {
            iceServers.push({ urls: turn.urls, username: turn.username, credential: turn.credential });
          }
        }
      } catch {
        /* без TURN звонок тоже возможен — просто не за строгим NAT */
      }
      // диагностика: ?ice=relay заставляет идти только через TURN
      const forceRelay = new URLSearchParams(window.location.search).get("ice") === "relay";

      const user = new Web.SimpleUser(WS_SERVER, {
        aor: WEB_AOR,
        media: { constraints: { audio: true, video: false }, remote: { audio } },
        userAgentOptions: {
          authorizationUsername: WEB_AOR.replace(/^sips?:/i, "").split("@")[0],
          authorizationPassword: WEB_PASS,
          displayName: "Сайт aplicon.ru",
          sessionDescriptionHandlerFactoryOptions: {
            peerConnectionConfiguration: {
              iceServers,
              ...(forceRelay ? { iceTransportPolicy: "relay" as RTCIceTransportPolicy } : {}),
            },
          },
        },
        delegate: {
          onCallAnswered: () => {
            setPhase("talk");
            setNote("");
          },
          onCallCreated: () => setPhase("calling"),
          onCallHangup: () => finish("Звонок завершён"),
          onServerDisconnect: () => {
            // после штатного завершения disconnect() тоже рвёт соединение — не пугаем пользователя
            if (!closingRef.current) setNote("Связь с телефонией прервалась");
          },
        },
      });

      userRef.current = user;
      await user.connect();
      await user.register();
      setPhase("calling");
      await user.call(DESTINATION);
    } catch (err) {
      console.error("call widget:", err);
      setPhase("error");
      setNote(humanError(err));
      void teardown();
    }
  }, [closed, finish, teardown]);

  // если АТС не ответила за 45 секунд — сбрасываем, чтобы виджет не завис
  useEffect(() => {
    if (phase !== "connecting" && phase !== "calling") return;
    const guard = setTimeout(() => {
      void hangUp();
      setNote("Не удалось дозвониться. Попробуйте ещё раз или оставьте номер.");
    }, 45_000);
    return () => clearTimeout(guard);
  }, [phase, hangUp]);

  useEffect(() => {
    if (phase !== "talk") return;
    setSeconds(0);
    timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [phase]);

  useEffect(() => () => void teardown(), [teardown]);

  const busy = phase === "connecting" || phase === "calling" || phase === "talk";
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  const submit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!consent) {
        setFormErr("Нужно согласие на обработку персональных данных.");
        return;
      }
      const digits = fPhone.replace(/\D/g, "");
      if (digits.length < 10) {
        setFormErr("Проверьте номер: нужно 10 цифр, например 912 345-67-89.");
        return;
      }
      setFormErr("");
      setSending(true);
      try {
        const res = await fetch(`${API}/api/callback`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: fPhone,
            name: fName,
            comment: fComment,
            page: typeof window !== "undefined" ? window.location.pathname : "",
            company: honey,
          }),
        });
        if (res.status === 429) {
          setFormErr("Слишком много заявок подряд. Позвоните нам по телефону.");
          return;
        }
        if (!res.ok) {
          setFormErr("Не получилось отправить. Позвоните нам по телефону.");
          return;
        }
        setSent(true);
      } catch {
        setFormErr("Нет связи с сервером. Позвоните нам по телефону.");
      } finally {
        setSending(false);
      }
    },
    [fPhone, fName, fComment, honey],
  );

  const openPanel = useCallback(() => {
    if (open) {
      if (busy) return;
      setOpen(false);
      return;
    }
    setOpen(true);
    setNote("");
    void loadLine();
  }, [open, busy, loadLine]);

  if (!supported) {
    return tel ? (
      <a
        href={`tel:${tel.replace(/[^\d+]/g, "")}`}
        className="fixed right-5 bottom-20 z-40 flex items-center gap-2 rounded-full border border-ap-accent/50 bg-ap-surface px-4 py-3 text-sm text-ap-accent sm:right-8 sm:bottom-24"
      >
        <PhoneIcon /> {tel}
      </a>
    ) : null;
  }

  return (
    <div className="fixed right-5 bottom-20 z-40 flex flex-col items-end gap-2 sm:right-8 sm:bottom-24">
      {open && (
        <div className="w-[21rem] max-w-[calc(100vw-2.5rem)] rounded-2xl border border-white/12 bg-ap-surface p-4 text-ap-ink shadow-2xl shadow-black/40">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-ap-display text-sm tracking-wide">
                {view === "form" || closed ? "Обратная связь" : "Звонок в Апликон"}
              </div>
              <div className="mt-1 text-xs text-white/60">
                {view === "form" || closed
                  ? "оставьте номер — перезвоним"
                  : phase === "talk"
                    ? `Разговор ${mm}:${ss}`
                    : LABEL[phase]}
              </div>
            </div>
            <button
              type="button"
              aria-label="Свернуть"
              onClick={() => setOpen(false)}
              className="rounded-md p-1 text-white/50 hover:text-white"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          {closed && (
            <p className="mt-3 rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-[12px] leading-relaxed text-white/70">
              Сейчас нерабочее время{line?.next_open_text ? `, откроемся ${line.next_open_text}` : ""}.
              Звонок через браузер в это время не соединяется.
            </p>
          )}

          {note && <p className="mt-3 text-xs leading-relaxed text-white/70">{note}</p>}

          {view === "form" || closed ? (
            sent ? (
              <div className="mt-4">
                <p className="m-0 text-sm leading-relaxed text-white/85">
                  Спасибо! Номер записали — перезвоним в рабочее время (Пн–Пт, 9:00–18:00).
                </p>
                {tel && (
                  <a
                    href={`tel:${tel.replace(/[^\d+]/g, "")}`}
                    className="mt-3 inline-block text-xs text-ap-accent"
                  >
                    Или позвоните сами: {tel}
                  </a>
                )}
              </div>
            ) : (
              <form onSubmit={submit} className="mt-4 grid gap-2.5">
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  value={fPhone}
                  onChange={(e) => setFPhone(e.target.value)}
                  placeholder="Телефон *"
                  className="w-full rounded-lg border border-white/15 bg-black/20 px-3 py-2 text-sm text-ap-ink placeholder:text-white/40 focus:border-ap-accent/70 focus:outline-none"
                />
                <input
                  type="text"
                  autoComplete="name"
                  value={fName}
                  onChange={(e) => setFName(e.target.value)}
                  placeholder="Имя (не обязательно)"
                  className="w-full rounded-lg border border-white/15 bg-black/20 px-3 py-2 text-sm text-ap-ink placeholder:text-white/40 focus:border-ap-accent/70 focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={fComment}
                  onChange={(e) => setFComment(e.target.value)}
                  placeholder="Коротко о вопросе (не обязательно)"
                  className="w-full resize-none rounded-lg border border-white/15 bg-black/20 px-3 py-2 text-sm text-ap-ink placeholder:text-white/40 focus:border-ap-accent/70 focus:outline-none"
                />
                {/* ловушка для ботов: люди этого поля не видят */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={honey}
                  onChange={(e) => setHoney(e.target.value)}
                  className="pointer-events-none absolute h-0 w-0 opacity-0"
                />
                <label className="flex items-start gap-2 text-[11.5px] leading-snug text-white/60">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    required
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-ap-accent"
                  />
                  <span>
                    Согласен на обработку персональных данных в соответствии с{" "}
                    <a href="/privacy/" target="_blank" rel="noopener" className="text-ap-accent underline">
                      политикой
                    </a>
                    .
                  </span>
                </label>
                {formErr && <p className="m-0 text-[12px] leading-snug text-red-300">{formErr}</p>}
                <button
                  type="submit"
                  disabled={sending}
                  className="mt-1 w-full rounded-lg bg-ap-accent px-3 py-2 text-sm font-medium text-ap-bg transition-colors hover:bg-ap-accent-hover disabled:opacity-60"
                >
                  {sending ? "Отправляем…" : "Жду звонка"}
                </button>
                <p className="m-0 text-[11px] leading-snug text-white/45">
                  Номер нужен, чтобы перезвонить: если не дозвонимся по вашему звонку, мы будем знать,
                  куда звонить. Имя и комментарий — по желанию.
                </p>
                {tel && (
                  <a
                    href={`tel:${tel.replace(/[^\d+]/g, "")}`}
                    className="text-[11px] text-white/55 hover:text-ap-accent"
                  >
                    Или позвоните: {tel}
                  </a>
                )}
              </form>
            )
          ) : (
            <>
              <div className="mt-4 flex items-center gap-2">
                {busy ? (
                  <button
                    type="button"
                    onClick={() => void hangUp()}
                    className="flex-1 rounded-lg bg-red-500/90 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-red-500"
                  >
                    Завершить
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void start()}
                    className="flex-1 rounded-lg bg-ap-accent px-3 py-2 text-sm font-medium text-ap-bg transition-colors hover:bg-ap-accent-hover"
                  >
                    {phase === "error" ? "Попробовать снова" : "Позвонить в офис"}
                  </button>
                )}
                {tel && (
                  <a
                    href={`tel:${tel.replace(/[^\d+]/g, "")}`}
                    className="rounded-lg border border-white/15 px-3 py-2 text-xs text-white/70 hover:border-ap-accent/60 hover:text-ap-accent"
                    title="Позвонить с телефона"
                  >
                    {tel}
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => setView("form")}
                className="mt-2.5 w-full text-left text-[11.5px] leading-snug text-white/50 hover:text-ap-accent"
              >
                Не дозвонились? Оставьте номер — перезвоним →
              </button>

              <p className="mt-2.5 text-[11px] leading-snug text-white/40">
                Нужен доступ к микрофону. Разговор идёт через браузер, ничего устанавливать не нужно.
              </p>
            </>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={openPanel}
        aria-label={busy ? "Открыть панель звонка" : closed ? "Оставить номер для обратной связи" : "Позвонить в Апликон"}
        className="group flex h-14 w-14 items-center justify-center rounded-full border border-ap-accent/50 bg-ap-surface text-ap-accent shadow-lg shadow-black/30 transition-colors hover:border-ap-accent hover:bg-ap-accent hover:text-ap-bg"
      >
        {closed && !open ? (
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M3 5.5A2.5 2.5 0 015.5 3h9A2.5 2.5 0 0117 5.5v6a2.5 2.5 0 01-2.5 2.5H9l-4 3v-3H5.5A2.5 2.5 0 013 11.5v-6z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        ) : (
          <PhoneIcon />
        )}
      </button>
    </div>
  );
}

function PhoneIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M4.2 3h3.1l1.4 3.5-1.9 1.4a10.6 10.6 0 005.3 5.3l1.4-1.9L17 12.7v3.1a1.6 1.6 0 01-1.8 1.6C8.6 16.8 3.2 11.4 2.6 4.8A1.6 1.6 0 014.2 3z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

"use client";

/**
 * Виджет звонка с сайта: посетитель нажимает кнопку, разрешает микрофон и говорит
 * с офисом через нашу ВАТС (WebRTC → Asterisk vats.aplicon.ru → аппарат 101).
 *
 * Параметры берутся из окружения на сборке (NEXT_PUBLIC_*), пароль приходит
 * из GitHub Actions secret — в репозитории его нет, но в собранном JS он виден:
 * это учётка «только в офис», без выхода в город.
 */

import { useCallback, useEffect, useRef, useState } from "react";

type Phase = "idle" | "connecting" | "calling" | "talk" | "error";

const WS_SERVER = process.env.NEXT_PUBLIC_VATS_WS ?? "wss://vats.aplicon.ru/ws";
const WEB_AOR = process.env.NEXT_PUBLIC_VATS_AOR ?? "sip:web@vats.aplicon.ru";
const WEB_PASS = process.env.NEXT_PUBLIC_VATS_PASS ?? "";
const DESTINATION = process.env.NEXT_PUBLIC_VATS_DEST ?? "sip:office@vats.aplicon.ru";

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
    return "Микрофон не найден. Позвоните нам по телефону.";
  }
  if (/connect|websocket|network/i.test(text)) {
    return "Не удалось связаться с телефонией. Попробуйте ещё раз или позвоните.";
  }
  return "Не получилось начать звонок. Попробуйте ещё раз или позвоните нам.";
}

export default function CallWidget({ phone }: { phone?: string }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [note, setNote] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [open, setOpen] = useState(false);
  const [supported, setSupported] = useState(true);

  const userRef = useRef<{ hangup: () => Promise<void>; disconnect: () => Promise<void> } | null>(null);
  const closingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setSupported(window.isSecureContext && typeof RTCPeerConnection !== "undefined");
  }, []);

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
    setOpen(true);
    setNote("");
    closingRef.current = false;
    setPhase("connecting");

    try {
      const { Web } = await import("sip.js");
      const audio = new Audio();
      audio.autoplay = true;
      audio.setAttribute("playsinline", "true");

      const user = new Web.SimpleUser(WS_SERVER, {
        aor: WEB_AOR,
        media: { constraints: { audio: true, video: false }, remote: { audio } },
        userAgentOptions: {
          authorizationUsername: WEB_AOR.replace(/^sips?:/i, "").split("@")[0],
          authorizationPassword: WEB_PASS,
          displayName: "Сайт aplicon.ru",
          sessionDescriptionHandlerFactoryOptions: {
            peerConnectionConfiguration: {
              iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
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
  }, [finish, teardown]);

  // если АТС не ответила за 45 секунд — сбрасываем, чтобы виджет не завис
  useEffect(() => {
    if (phase !== "connecting" && phase !== "calling") return;
    const guard = setTimeout(() => {
      void hangUp();
      setNote("Не удалось дозвониться. Попробуйте ещё раз или позвоните нам.");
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

  if (!supported) {
    return phone ? (
      <a
        href={`tel:${phone.replace(/[^\d+]/g, "")}`}
        className="fixed right-5 bottom-20 z-40 flex items-center gap-2 rounded-full border border-ap-accent/50 bg-ap-surface px-4 py-3 text-sm text-ap-accent sm:right-8 sm:bottom-24"
      >
        <PhoneIcon /> {phone}
      </a>
    ) : null;
  }

  return (
    <div className="fixed right-5 bottom-20 z-40 flex flex-col items-end gap-2 sm:right-8 sm:bottom-24">
      {open && (
        <div className="w-[19rem] rounded-2xl border border-white/12 bg-ap-surface p-4 text-ap-ink shadow-2xl shadow-black/40">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-ap-display text-sm tracking-wide">Звонок в Апликон</div>
              <div className="mt-1 text-xs text-white/60">
                {phase === "talk" ? `Разговор ${mm}:${ss}` : LABEL[phase]}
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

          {note && <p className="mt-3 text-xs leading-relaxed text-white/70">{note}</p>}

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
            {phone && (
              <a
                href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                className="rounded-lg border border-white/15 px-3 py-2 text-xs text-white/70 hover:border-ap-accent/60 hover:text-ap-accent"
                title="Позвонить с телефона"
              >
                {phone}
              </a>
            )}
          </div>

          <p className="mt-3 text-[11px] leading-snug text-white/40">
            Нужен доступ к микрофону. Разговор идёт через браузер, ничего устанавливать не нужно.
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={() => (open ? void hangUp() : busy ? setOpen(true) : setOpen(!open))}
        aria-label={busy ? "Открыть панель звонка" : "Позвонить в Апликон"}
        className="group flex h-14 w-14 items-center justify-center rounded-full border border-ap-accent/50 bg-ap-surface text-ap-accent shadow-lg shadow-black/30 transition-colors hover:bg-ap-accent hover:text-ap-bg"
      >
        {busy ? (
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ap-accent opacity-70" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-ap-accent" />
          </span>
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
        d="M4.2 3h2.6l1.3 3.4-1.7 1.3a10.5 10.5 0 0 0 5 5l1.3-1.7 3.4 1.3v2.6c0 .8-.7 1.5-1.5 1.5A13.6 13.6 0 0 1 2.7 4.5C2.7 3.7 3.4 3 4.2 3Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

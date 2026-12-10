"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { readConsent, saveConsent, type Consent } from "@/lib/consent";

export default function CookieBanner() {
  const [consent, setConsent] = useState<Consent | null | undefined>(undefined);
  const [detailed, setDetailed] = useState(false);

  useEffect(() => {
    const c = readConsent();
    setConsent(c);
    const onChange = () => setConsent(readConsent());
    window.addEventListener("cookie-consent", onChange);
    return () => window.removeEventListener("cookie-consent", onChange);
  }, []);

  // пока не прочитали localStorage — ничего не рисуем, чтобы не мигало
  if (consent === undefined || consent !== null) return null;

  const decide = (analytics: boolean) => setConsent(saveConsent(analytics));

  return (
    <div
      role="dialog"
      aria-label="Согласие на использование cookie"
      className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-[560px] rounded-[16px] border border-white/15 bg-[#141c26]/97 p-5 shadow-[0_18px_50px_rgba(0,0,0,.45)] backdrop-blur md:inset-x-auto md:left-5 md:right-auto"
    >
      <p className="m-0 text-[14px] leading-[1.55] text-ap-ink">
        Мы используем cookie. Исключительно с благими намерениями: необходимые — чтобы сайт
        работал, аналитические — чтобы понимать, что стоит улучшить.
      </p>

      {detailed && (
        <div className="mt-3 grid gap-2 rounded-[10px] border border-white/12 p-3 text-[13px] leading-[1.5] text-white/70">
          <label className="flex items-start gap-2">
            <input type="checkbox" checked disabled className="mt-0.5 accent-ap-accent" />
            <span>
              <b className="text-ap-ink">Необходимые</b> — сессия, настройки отображения (в том числе
              версия для слабовидящих). Включаются всегда.
            </span>
          </label>
          <label className="flex items-start gap-2">
            <input type="checkbox" checked readOnly className="mt-0.5 accent-ap-accent" />
            <span>
              <b className="text-ap-ink">Аналитические</b> — Яндекс.Метрика: обезличенная статистика
              посещений. Можно отключить кнопкой ниже.
            </span>
          </label>
        </div>
      )}

      <p className="mt-3 mb-0 text-[12.5px] leading-[1.5] text-white/55">
        Что именно собираем и зачем — в{" "}
        <Link href="/privacy/" className="text-ap-accent no-underline hover:underline">
          политике обработки персональных данных
        </Link>
        . Выбор можно изменить в любой момент, очистив данные сайта в браузере.
      </p>

      <div className="mt-4 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => decide(true)}
          className="rounded-full bg-ap-accent px-5 py-2.5 text-[14px] font-semibold text-[#1A2430] transition-colors hover:bg-ap-accent-hover"
        >
          Принять все
        </button>
        <button
          type="button"
          onClick={() => decide(false)}
          className="rounded-full border border-white/25 px-5 py-2.5 text-[14px] text-ap-ink transition-colors hover:border-ap-accent"
        >
          Только необходимые
        </button>
        <button
          type="button"
          onClick={() => setDetailed((v) => !v)}
          className="rounded-full px-3 py-2.5 text-[13.5px] text-white/60 transition-colors hover:text-ap-accent"
        >
          {detailed ? "Свернуть" : "Подробнее"}
        </button>
      </div>
    </div>
  );
}

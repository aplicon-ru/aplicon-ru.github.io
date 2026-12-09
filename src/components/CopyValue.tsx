"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Значение реквизита с кнопкой «копировать».
 *
 * Копируется «машинная» форма: если значение набрано только цифрами и пробелами
 * (ИНН, ОГРН, р/с, БИК, к/с — пробелы для читаемости), в буфер уходит строка
 * без пробелов. Текстовые значения (наименование, банк, адрес) копируются как есть.
 */
function machineForm(value: string) {
  return /^\d[\d\s]*$/.test(value) ? value.replace(/[\s\u00A0\u202F\u2009]/g, "") : value.trim();
}

export default function CopyValue({
  label,
  value,
  mono = false,
  href,
}: {
  label: string;
  value: string;
  mono?: boolean;
  /** если задан — значение выводится ссылкой (например, tel: для телефона) */
  href?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = useCallback(async () => {
    const text = machineForm(value);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // HTTP или старый браузер: запасной путь через скрытую textarea
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  }, [value]);

  return (
    <span className="flex w-full items-center justify-between gap-3">
      {href ? (
        <a
          href={href}
          className={`${mono ? "font-ap-mono text-[14.5px] break-all" : "text-[15.5px]"} text-ap-ink underline-offset-3 transition-colors hover:!text-ap-accent hover:underline`}
        >
          {value}
        </a>
      ) : (
        <span className={mono ? "font-ap-mono text-[14.5px] break-all text-ap-ink" : "text-[15.5px] text-ap-ink"}>
          {value}
        </span>
      )}
      <button
        type="button"
        onClick={copy}
        aria-label={`Скопировать: ${label}`}
        title={`Копировать ${label}`}
        className={`relative -mr-1 inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md border text-[11.5px] transition after:absolute after:-inset-1.5 after:rounded-md after:content-['']
          ${copied ? "w-auto px-2" : "w-8 px-1.5"}
          ${copied
            ? "border-ap-accent/70 text-ap-accent"
            : "border-white/15 text-white/45 hover:border-ap-accent/60 hover:text-ap-accent focus-visible:border-ap-accent/60 focus-visible:text-ap-accent"}`}
      >
        {copied ? (
          <>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 12.5 9.5 18 20 6.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="pr-0.5">скопировано</span>
          </>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="9" y="9" width="11" height="12" rx="2.2" stroke="currentColor" strokeWidth="1.8" />
            <path d="M15 6.5V5.2A2.2 2.2 0 0 0 12.8 3H6.2A2.2 2.2 0 0 0 4 5.2v9.1a2.2 2.2 0 0 0 2.2 2.2h1.3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        )}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? `Скопировано: ${label}` : ""}
      </span>
    </span>
  );
}

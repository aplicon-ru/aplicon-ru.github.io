"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Кнопка «скопировать всё разом».
 *
 * Нужна на странице реквизитов: бухгалтер или менеджер контрагента забирает
 * комплект одним нажатием, а не пятнадцатью. Текст готовит серверный компонент —
 * здесь только буфер обмена и обратная связь.
 */
export default function CopyAll({
  text,
  label = "Скопировать все реквизиты",
  doneLabel = "Реквизиты в буфере",
  hint,
}: {
  text: string;
  label?: string;
  doneLabel?: string;
  /** короткая подпись под кнопкой: что именно попадёт в буфер */
  hint?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = useCallback(async () => {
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
    timer.current = setTimeout(() => setCopied(false), 2400);
  }, [text]);

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={copy}
        className={`inline-flex items-center gap-2.5 rounded-[10px] border px-4 py-2.5 text-[14.5px] font-semibold transition
          ${copied
            ? "border-ap-accent bg-ap-accent/12 text-ap-accent"
            : "border-white/18 text-ap-ink hover:border-ap-accent/70 hover:text-ap-accent focus-visible:border-ap-accent focus-visible:text-ap-accent"}`}
      >
        {copied ? (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 12.5 9.5 18 20 6.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="9" y="9" width="11" height="12" rx="2.2" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="M15 6.5V5.2A2.2 2.2 0 0 0 12.8 3H6.2A2.2 2.2 0 0 0 4 5.2v9.1a2.2 2.2 0 0 0 2.2 2.2h1.3"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        )}
        {copied ? doneLabel : label}
      </button>
      {hint ? <span className="text-[12.5px] leading-[1.5] text-white/45">{hint}</span> : null}
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? doneLabel : ""}
      </span>
    </div>
  );
}

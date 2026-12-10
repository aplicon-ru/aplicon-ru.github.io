"use client";

import { useEffect, useState } from "react";
import { METRIKA_COUNTER_ID, METRIKA_INLINE_SCRIPT } from "@/lib/metrika";
import { readConsent } from "@/lib/consent";

/**
 * Яндекс.Метрика подключается только после согласия на аналитические cookie:
 * по 152-ФЗ cookie-идентификаторы вкупе с IP относятся к персональным данным.
 */
export default function MetrikaGate() {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const check = () => setAllowed(readConsent()?.analytics === true);
    check();
    window.addEventListener("cookie-consent", check);
    return () => window.removeEventListener("cookie-consent", check);
  }, []);

  useEffect(() => {
    if (!allowed) return;
    if (document.getElementById("ym-script")) return;
    const s = document.createElement("script");
    s.id = "ym-script";
    s.innerHTML = METRIKA_INLINE_SCRIPT;
    document.head.appendChild(s);
  }, [allowed]);

  if (!allowed) return null;

  return (
    <noscript>
      <div>
        <img
          src={`https://mc.yandex.ru/watch/${METRIKA_COUNTER_ID}`}
          style={{ position: "absolute", left: "-9999px" }}
          alt=""
        />
      </div>
    </noscript>
  );
}

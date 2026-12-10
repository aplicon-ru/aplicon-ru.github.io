"use client";

import { useEffect, useState } from "react";

export type A11ySettings = {
  font: 0 | 1 | 2;
  theme: "normal" | "dark" | "bw" | "sepia";
  spacing: 0 | 1 | 2;
  images: boolean;
};

const KEY = "aplicon_a11y";

export const DEFAULTS: A11ySettings = { font: 0, theme: "normal", spacing: 0, images: true };

export function readA11y(): A11ySettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<A11ySettings>) };
  } catch {
    return DEFAULTS;
  }
}

export function applyA11y(s: A11ySettings) {
  const html = document.documentElement;
  if (s.font) html.setAttribute("data-a11y-font", String(s.font));
  else html.removeAttribute("data-a11y-font");

  if (s.spacing) html.setAttribute("data-a11y-spacing", String(s.spacing));
  else html.removeAttribute("data-a11y-spacing");

  if (s.theme !== "normal") html.setAttribute("data-a11y-theme", s.theme);
  else html.removeAttribute("data-a11y-theme");

  if (!s.images) html.setAttribute("data-a11y-images", "off");
  else html.removeAttribute("data-a11y-images");
}

export function saveA11y(s: A11ySettings) {
  localStorage.setItem(KEY, JSON.stringify(s));
  applyA11y(s);
}

/** Скрипт в <head>: применяет настройки до первой отрисовки, чтобы не мигало. */
export const A11Y_BOOT = `try{var s=JSON.parse(localStorage.getItem("${KEY}")||"{}");var h=document.documentElement;
if(s.font)h.setAttribute("data-a11y-font",s.font);
if(s.spacing)h.setAttribute("data-a11y-spacing",s.spacing);
if(s.theme&&s.theme!=="normal")h.setAttribute("data-a11y-theme",s.theme);
if(s.images===false)h.setAttribute("data-a11y-images","off");}catch(e){}`;

const FONT_LABEL = ["Обычный", "Крупный", "Очень крупный"];
const SPACING_LABEL = ["Обычный", "Средний", "Большой"];

export default function A11ySettingsPanel() {
  const [s, setS] = useState<A11ySettings>(DEFAULTS);

  useEffect(() => setS(readA11y()), []);

  const update = (patch: Partial<A11ySettings>) => {
    const next = { ...s, ...patch };
    setS(next);
    saveA11y(next);
  };

  const reset = () => {
    setS(DEFAULTS);
    localStorage.removeItem(KEY);
    applyA11y(DEFAULTS);
  };

  return (
    <div className="a11y-panel">
      <section>
        <h2>Размер шрифта</h2>
        <div className="row">
          {[0, 1, 2].map((v) => (
            <button
              key={v}
              type="button"
              className={s.font === v ? "chip on" : "chip"}
              onClick={() => update({ font: v as 0 | 1 | 2 })}
              aria-pressed={s.font === v}
            >
              <span style={{ fontSize: [15, 18, 22][v] }}>А</span>
              <span className="lbl">{FONT_LABEL[v]}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>Цветовая схема</h2>
        <div className="row">
          {(
            [
              ["normal", "Обычная"],
              ["dark", "Тёмная"],
              ["bw", "Ч/Ж"],
              ["sepia", "Сепия"],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              type="button"
              className={s.theme === v ? "chip on" : "chip"}
              onClick={() => update({ theme: v })}
              aria-pressed={s.theme === v}
            >
              <span className={`swatch ${v}`} aria-hidden />
              <span className="lbl">{label}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>Межбуквенный интервал</h2>
        <div className="row">
          {[0, 1, 2].map((v) => (
            <button
              key={v}
              type="button"
              className={s.spacing === v ? "chip on" : "chip"}
              onClick={() => update({ spacing: v as 0 | 1 | 2 })}
              aria-pressed={s.spacing === v}
            >
              <span className="lbl">{SPACING_LABEL[v]}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>Изображения</h2>
        <label className="toggle">
          <input type="checkbox" checked={!s.images} onChange={(e) => update({ images: !e.target.checked })} />
          <span>Отключить изображения</span>
        </label>
      </section>

      <button type="button" className="reset" onClick={reset}>
        Сбросить настройки
      </button>
    </div>
  );
}

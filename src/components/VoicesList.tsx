"use client";

import { useState } from "react";
import Link from "next/link";
import voices from "../../content/voices.json";

type Item = (typeof voices)[number];

const CHIPS: { key: string; label: string }[] = [
  { key: "all", label: "Все" },
  { key: "alena", label: "Алёна" },
  { key: "filipp", label: "Филипп" },
];

export default function VoicesList() {
  const [voice, setVoice] = useState("all");
  const list = (voices as Item[]).filter((v) => voice === "all" || v.voice === voice);

  return (
    <main>
      <section className="mx-auto max-w-[1140px] px-6 pt-[clamp(26px,3.2vw,40px)]">
        <h1 className="m-0 max-w-[24ch] font-ap-display text-[clamp(29px,4.2vw,46px)] leading-[1.14] font-medium tracking-[-.005em] text-wrap-pretty">
          Голоса нашей АТС
        </h1>
        <p className="mt-5 mb-0 max-w-[62ch] text-[clamp(16px,1.4vw,19px)] leading-[1.6] text-white/82 text-wrap-pretty">
          Двенадцать сценариев в двух голосах — ровно те файлы, которые слышит звонящий. Голос меняется
          по чётности дня: Алёна — в нечётные числа, Филипп — в чётные. Так приветствие не примелькается
          ни сотрудникам, ни постоянным клиентам.
        </p>
        <p className="mt-4 mb-0 max-w-[62ch] text-[15.5px] leading-[1.6] text-white/62 text-wrap-pretty">
          Записано в телефонной полосе 8 кГц: по линии выше 3,4 кГц всё равно не проходит. В наушниках
          файл звучит уже, чем обычная запись, — это не дефект, а честная телефонная линия.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-2.5 border-t border-white/12 pt-6">
          <span className="mr-1 font-ap-mono text-[11.5px] tracking-[.1em] text-white/50 uppercase">Голос</span>
          {CHIPS.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setVoice(c.key)}
              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                voice === c.key
                  ? "border-ap-accent bg-ap-accent font-semibold text-ap-bg"
                  : "border-white/20 text-white/78 hover:!border-ap-accent/60 hover:!text-ap-accent"
              }`}
            >
              {c.label}
            </button>
          ))}
          <span className="ml-auto font-ap-mono text-[12.5px] text-white/50">{list.length} из {voices.length}</span>
        </div>
      </section>

      <section className="mx-auto max-w-[1140px] px-6 pt-7 pb-[clamp(40px,6vw,72px)]">
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((v) => (
            <article
              key={v.id}
              className="rounded-[14px] border border-white/[.09] bg-ap-surface p-[clamp(16px,2vw,22px)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="m-0 font-ap-display text-[16.5px] leading-[1.3] font-medium text-wrap-pretty">
                    {v.title}
                  </h2>
                  <div className="mt-1 text-[12.5px] leading-[1.4] text-white/55">{v.when}</div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] ${
                      v.voice === "alena"
                        ? "border-[#5a2b3d] text-[#f0a6c0]"
                        : "border-[#26405e] text-[#8fb8f0]"
                    }`}
                  >
                    {v.voiceRu}
                  </span>
                  <span className="font-ap-mono text-[11px] text-white/45">{v.dur} с</span>
                </div>
              </div>

              <audio
                preload="metadata"
                controls
                src={v.file}
                className="mt-4 w-full [color-scheme:dark]"
              />

              <p className="m-0 mt-3.5 text-[13.5px] leading-[1.55] text-white/72 text-wrap-pretty">{v.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1140px] border-t border-white/12 px-6 py-[clamp(26px,3vw,36px)] pb-[clamp(56px,8vw,96px)]">
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-[15.5px] font-semibold">
          <Link href="/blog/vats-378780" className="text-ap-accent">
            Как мы собирали АТС: разбор →
          </Link>
          <span className="text-white/30">·</span>
          <Link href="/contact" className="text-ap-accent">
            Обсудить свою телефонию →
          </Link>
        </div>
      </section>
    </main>
  );
}

import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import { privacy, privacyVersion } from "../../../content/privacy";
import { site } from "@/lib/content/site";

export const metadata: Metadata = {
  title: "Политика обработки персональных данных",
  description:
    "Политика обработки персональных данных ООО «Апликон»: правовые основания, цели, сроки хранения, cookie и веб-аналитика, права субъекта.",
};

export default function PrivacyPage() {
  return (
    <main>
      <Breadcrumbs
        items={[{ label: "Главная", href: "/" }, { label: "Политика обработки персональных данных" }]}
        maxWidth="max-w-[860px]"
      />
      <section className="mx-auto max-w-[860px] px-6 pt-[clamp(24px,3vw,36px)] pb-[clamp(48px,7vw,96px)]">
        <h1 className="m-0 max-w-[26ch] font-ap-display text-[clamp(28px,4vw,44px)] leading-[1.12] font-medium text-wrap-pretty">
          Политика обработки персональных данных
        </h1>
        <p className="mt-4 text-[13.5px] text-white/55">
          ООО «{site.name}» · {privacyVersion}
        </p>

        {privacy.map((ch) => (
          <section key={ch.title} className="mt-9">
            <h2 className="mb-3 font-ap-display text-[clamp(17px,1.9vw,21px)] font-medium text-ap-ink">
              {ch.title}
            </h2>
            <div className="grid gap-2.5">
              {ch.items.map((it) => (
                <p key={it.n} className="m-0 max-w-[78ch] text-[15px] leading-[1.65] text-white/76">
                  <span className="mr-2 text-white/45">{it.n}</span>
                  {it.text}
                </p>
              ))}
            </div>
          </section>
        ))}

        <p className="mt-10 max-w-[78ch] text-[13.5px] leading-[1.6] text-white/50">
          Утверждённая редакция для печати предоставляется по запросу на{" "}
          <a href={`mailto:${site.email}`} className="text-ap-accent no-underline hover:underline">
            {site.email}
          </a>
          .
        </p>
      </section>
    </main>
  );
}

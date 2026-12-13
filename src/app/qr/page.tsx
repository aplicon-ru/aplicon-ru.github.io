import type { Metadata } from "next";
import Link from "next/link";
import site from "../../../content/site.json";

/**
 * Посадочная с QR-кода на табличке: aplicon.ru/qr
 *
 * Одна короткая ссылка, с которой человек попадает и на сайт компании, и в
 * академию. Табличка на двери печатается один раз, поэтому адрес должен быть
 * коротким и постоянным: /qr менять нельзя, иначе придётся перепечатывать знак.
 */
export const metadata: Metadata = {
  title: "Апликон и Академия Апликон",
  description:
    "Ссылки с таблички: сайт компании aplicon.ru и Академия Апликон — обучение на платформе 1С:Предприятие.",
  alternates: { canonical: "/qr/" },
  // Страница-транзит: в поиске ей делать нечего, но ссылки должны работать.
  robots: { index: false, follow: true },
};

const links = [
  {
    href: "https://aplicon.ru/",
    title: "Апликон",
    kind: "Сайт компании",
    text: "Разработка, исследования и проекты: 1С, инфраструктура, свои продукты.",
    cta: "aplicon.ru",
  },
  {
    href: "https://academy.aplicon.ru/",
    title: "Академия Апликон",
    kind: "Обучение",
    text: "Программы дополнительного профессионального образования по 1С, сведения об организации, личный кабинет слушателя.",
    cta: "academy.aplicon.ru",
  },
];

export default function QrPage() {
  return (
    <main className="mx-auto max-w-[880px] px-6 pt-[clamp(32px,6vw,72px)] pb-[clamp(48px,8vw,96px)]">
      <p className="mb-3 text-[12px] tracking-[.12em] uppercase text-ap-accent">ООО «Апликон» · Оренбург</p>
      <h1 className="m-0 font-ap-display text-[clamp(30px,5vw,52px)] leading-[1.1] font-medium text-ap-ink">
        Куда ведёт код с таблички
      </h1>
      <p className="mt-4 max-w-[58ch] text-[clamp(15px,1.3vw,17px)] leading-[1.6] text-white/66">
        Два сайта одной организации. Если вы у двери и хотите посмотреть программы — открывайте
        академию; если нужны разработка, проекты или реквизиты — сайт компании.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            className="group flex flex-col rounded-[18px] border border-white/12 bg-ap-surface/50 p-6 no-underline transition-colors hover:border-ap-accent/60"
          >
            <span className="text-[11px] tracking-[.1em] uppercase text-white/45">{l.kind}</span>
            <span className="mt-2 font-ap-display text-[22px] leading-[1.2] font-medium text-ap-ink">
              {l.title}
            </span>
            <span className="mt-2.5 flex-1 text-[14px] leading-[1.6] text-white/66">{l.text}</span>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-ap-accent">
              {l.cta} <span aria-hidden>→</span>
            </span>
          </a>
        ))}
      </div>

      <dl className="mt-10 grid gap-3 border-t border-white/12 pt-6 text-[14.5px] leading-[1.6] text-white/72 sm:grid-cols-2">
        <div>
          <dt className="m-0 text-[12.5px] uppercase tracking-[.08em] text-white/45">Адрес</dt>
          <dd className="m-0 text-ap-ink">460048, Оренбург, ул. Промышленная, зд. 5/4, помещение 6</dd>
        </div>
        <div>
          <dt className="m-0 text-[12.5px] uppercase tracking-[.08em] text-white/45">Часы</dt>
          <dd className="m-0 text-ap-ink">Пн–Пт 9:00–18:00, только по записи</dd>
        </div>
        <div>
          <dt className="m-0 text-[12.5px] uppercase tracking-[.08em] text-white/45">Телефон</dt>
          <dd className="m-0">
            <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className="text-ap-ink underline-offset-3 hover:text-ap-accent hover:underline">
              {site.phone}
            </a>
          </dd>
        </div>
        <div>
          <dt className="m-0 text-[12.5px] uppercase tracking-[.08em] text-white/45">Почта</dt>
          <dd className="m-0">
            <a href="mailto:hello@aplicon.ru" className="text-ap-ink underline-offset-3 hover:text-ap-accent hover:underline">
              hello@aplicon.ru
            </a>
          </dd>
        </div>
      </dl>

      <p className="mt-8 text-[13px] text-white/45">
        Реквизиты для договоров — <Link href="/legal/" className="text-ap-accent no-underline hover:underline">aplicon.ru/legal</Link>
        {" · "}короткая ссылка <Link href="/inn/" className="text-ap-accent no-underline hover:underline">aplicon.ru/inn</Link>
      </p>
    </main>
  );
}

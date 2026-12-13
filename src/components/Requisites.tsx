import rows from "../../content/legal.json";
import notice from "../../content/legal-notice.json";
import Breadcrumbs from "@/components/Breadcrumbs";
import CopyAll from "@/components/CopyAll";
import CopyValue from "@/components/CopyValue";
import { telHref } from "@/lib/phone";

const MONO_ROWS = new Set(["р/с", "БИК", "к/с", "ИНН", "КПП", "ОКПО", "ОКВЭД", "ОГРН", "ЭДО"]);

/** В буфер уходит «машинная» форма: числа без пробелов, остальное как есть. */
function machineForm(value: string) {
  return /^\d[\d\s]*$/.test(value) ? value.replace(/[\s\u00A0\u202F\u2009]/g, "") : value.trim();
}

/** Комплект реквизитов одним блоком: наименование, затем поля «Ключ: значение». */
function requisitesBlock(list: [string, string][]) {
  // «Наименование» в блок не идёт: полное наименование уже первая строка.
  const body = list
    .filter(([label]) => label !== "Наименование")
    .map(([label, value]) => `${label}: ${machineForm(value)}`)
    .join("\n");
  return `Общество с ограниченной ответственностью «Апликон»\n${body}`;
}

/**
 * Содержимое страницы реквизитов. Живёт отдельно, потому что страница
 * открывается по двум адресам: /legal (канонический) и /inn (короткая ссылка
 * для контрагентов). Контент обязан совпадать — правки только здесь.
 */
export default function Requisites({
  breadcrumbLabel = "О компании и реквизиты",
}: {
  breadcrumbLabel?: string;
}) {
  return (
    <>
      <Breadcrumbs
        items={[{ label: "Главная", href: "/" }, { label: breadcrumbLabel }]}
        maxWidth="max-w-[1000px]"
      />
      <section className="mx-auto max-w-[1000px] px-6 pt-[clamp(28px,3.5vw,44px)] pb-[clamp(32px,4vw,48px)]">
        <h1 className="m-0 mb-5 max-w-[24ch] font-ap-display text-[clamp(30px,4.4vw,50px)] leading-[1.12] font-medium text-wrap-pretty">
          О компании и реквизиты
        </h1>
        <div className="mb-7 rounded-[14px] border border-[rgba(232,169,77,.5)] bg-[rgba(232,169,77,.07)] p-5 md:p-6">
          <div className="mb-2.5 text-[12px] tracking-[.12em] uppercase text-ap-accent">{notice.title}</div>
          <p className="m-0 max-w-[64ch] text-[clamp(14.5px,1.1vw,15.5px)] leading-[1.62] text-ap-ink text-wrap-pretty">
            {notice.text}
          </p>
          {notice.document ? (
            <a
              href={notice.document.href}
              target="_blank"
              rel="noopener"
              className="mt-3.5 inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-ap-accent underline decoration-[rgba(232,169,77,.45)] underline-offset-4 hover:!text-ap-accent-hover hover:decoration-current"
            >
              {notice.document.label} <span aria-hidden>↗</span>
            </a>
          ) : null}
        </div>
        <p className="m-0 max-w-[64ch] text-[clamp(15px,1.2vw,17px)] leading-[1.6] text-white/66 text-wrap-pretty">
          При заключении договоров с ООО «Апликон» в преамбуле договора необходимо указывать:
        </p>
        <p className="mt-4.5 mb-0 max-w-[64ch] text-base leading-[1.62] text-ap-ink text-wrap-pretty">
          Общество с ограниченной ответственностью «Апликон», в лице Генерального директора Мирошниченко Александра Васильевича, действующего на основании устава.
        </p>
        <p className="mt-4.5 mb-0 max-w-[64ch] text-[clamp(15px,1.2vw,17px)] leading-[1.6] text-white/66 text-wrap-pretty">
          Также сообщаем свои почтовые и банковские реквизиты для включения в договор:
        </p>
        <div className="mt-5">
          <CopyAll
            text={requisitesBlock(rows as [string, string][])}
            hint="В буфер попадут наименование и все поля ниже — по строке на реквизит, числа без пробелов."
          />
        </div>
      </section>
      <section className="mx-auto max-w-[1000px] px-6 pb-[clamp(64px,9vw,112px)]">
        <div className="grid">
          {rows.map(([label, value], i) => (
            <div
              key={label}
              className={`ap-2col grid grid-cols-[minmax(0,250px)_minmax(0,1fr)] gap-x-[clamp(10px,2vw,32px)] border-t border-white/14 px-1 py-4.5 ${i === rows.length - 1 ? "border-b" : ""}`}
            >
              <span className="text-sm text-white/66">{label}</span>
              <CopyValue
                label={label}
                value={value}
                mono={MONO_ROWS.has(label)}
                href={label === "Телефон" ? telHref(value) : undefined}
              />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

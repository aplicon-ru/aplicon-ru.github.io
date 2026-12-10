import Link from "next/link";
import A11ySettingsPanel from "../../components/A11ySettings";

export const metadata = {
  title: "Версия для слабовидящих",
  description:
    "Настройки отображения сайта Апликон: размер шрифта, цветовая схема, межбуквенный интервал, отключение изображений.",
};

export default function DostupnostPage() {
  return (
    <div className="mx-auto max-w-[760px] px-6">
      <nav aria-label="Хлебные крошки" className="pt-8 pb-2 text-[13px] text-white/55">
        <Link href="/" className="text-white/55 no-underline hover:!text-ap-accent">
          Главная
        </Link>
        <span className="mx-2">/</span>
        <span className="text-white/80">Версия для слабовидящих</span>
      </nav>

      <header className="pt-4 pb-8">
        <h1 className="m-0 font-ap-display text-[clamp(26px,3.4vw,38px)] leading-[1.14] font-medium text-ap-ink">
          Версия для слабовидящих
        </h1>
        <p className="mt-4 max-w-[66ch] text-[15px] leading-[1.62] text-white/72">
          Настройте отображение сайта под свои потребности. Параметры применяются ко всем
          страницам и сохраняются в браузере.
        </p>
      </header>

      <div className="rounded-[16px] border border-white/12 bg-ap-surface/45 p-6 md:p-7">
        <A11ySettingsPanel />
      </div>

      <p className="mt-6 text-[13px] leading-[1.6] text-white/50">
        Настройки хранятся только в вашем браузере (localStorage) и не передаются на сервер.
        Чтобы вернуть обычный вид — нажмите «Сбросить настройки».
      </p>

      <p className="mt-8 mb-16 text-[15px]">
        <Link href="/" className="text-ap-accent no-underline hover:underline">
          ← Вернуться на сайт
        </Link>
      </p>
    </div>
  );
}

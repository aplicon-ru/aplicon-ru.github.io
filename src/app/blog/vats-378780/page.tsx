import type { Metadata } from "next";
import Link from "next/link";
import ReadingProgress from "@/components/article/ReadingProgress";
import ArticleToc from "@/components/article/ArticleToc";
import ArticleTocMobile from "@/components/article/ArticleTocMobile";
import CodeBlock from "@/components/article/CodeBlock";
import Breadcrumbs from "@/components/Breadcrumbs";
import toc from "../../../../content/vats-toc.json";

export const metadata: Metadata = { title: "Своя АТС на Asterisk: сценарий звонка целиком" };

const th = "px-4.5 py-3.5 text-[13px] font-semibold tracking-[.06em] text-white/70 uppercase whitespace-nowrap";
const td = "border-t border-white/10 px-4.5 py-3.5";
const tdMono = `${td} font-ap-mono text-[13.5px] whitespace-nowrap text-white/80`;
const tdBody = `${td} text-white/80`;
const tdStrong = `${td} font-semibold`;

export default function VatsPage() {
  return (
    <main>
      <ReadingProgress />

      <Breadcrumbs items={[{ label: "Блог", href: "/blog" }, { label: "АТС" }]} maxWidth="max-w-[1140px]" />

      <ArticleTocMobile items={toc} />

      <div className="mx-auto flex max-w-[1140px] items-stretch flex-wrap gap-x-[clamp(24px,4vw,64px)] gap-y-0 px-6">
        <ArticleToc items={toc} />

        <div className="order-2 min-w-0 flex-[6_1_600px]">
          <section className="pt-[clamp(20px,3vw,32px)] pb-[clamp(28px,3.5vw,40px)]">
            <h1 className="m-0 font-ap-display text-[clamp(28px,4.2vw,46px)] leading-[1.16] font-medium tracking-[-.005em] text-wrap-pretty">
              Своя АТС на Asterisk: сценарий звонка целиком
            </h1>
            <p className="mt-5.5 mb-0 max-w-[50ch] text-[clamp(17px,1.5vw,21px)] leading-[1.56] text-white/86 text-wrap-pretty">
              Как мы собрали телефонию для собственного офиса: расписание с праздниками, два голоса, тихая
              переадресация и звонок прямо с сайта
            </p>
            <p className="mt-6.5 mb-0 font-ap-mono text-[12.5px] tracking-[.05em] text-white/62">
              Декабрь 2026 · разбор на ~15 минут
            </p>
          </section>

          <section id="a-result" className="scroll-mt-22 border-t border-white/12 py-[clamp(38px,5vw,60px)]">
            <div className="mb-5.5 flex items-baseline gap-3.5">
              <span className="font-ap-pixel text-sm text-ap-accent">10</span>
              <h2 className="m-0 font-ap-display text-[clamp(21px,2.4vw,28px)] leading-[1.22] font-medium text-wrap-pretty">Коротко о результате</h2>
            </div>
            <div className="rounded-[14px] border border-white/[.09] bg-ap-surface p-[clamp(22px,3vw,30px)]">
              <div className="grid gap-4 text-[17px] leading-[1.64] text-white/86">
                <p className="m-0 text-[clamp(17.5px,1.7vw,20px)] leading-[1.5] text-ap-ink text-wrap-pretty">У нас один номер — 378780. Звонящий попадает на нашу станцию, слышит приветствие, которое знает, какой сегодня день и который час, затем его звонок идёт в офис. Не взяли за двадцать секунд — звонок уходит на сотовый, и разговор начнётся только после нажатия «8». Не взяли и там — запись уйдёт письмом с расшифровкой.</p>
                <p className="m-0 text-wrap-pretty">Всё это живёт на одном VPS: одно ядро, 1,6 ГБ памяти, 2,3 ГБ диска. Asterisk 22 из пакетов Ubuntu, рядом nginx со страницей, где можно послушать все 24 варианта приветствий, и два systemd-таймера, которые пересчитывают режим линии и отправляют накопленные уведомления.</p>
                <p className="m-0 text-wrap-pretty">Экономия здесь не главное. Главное — сценарий разговора стал текстовым файлом в git: его можно перечитать, обсудить и откатить. У облачного конструктора так не получится.</p>
              </div>
            </div>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Чего мы не сделали и почему — тоже в статье: резервирования нет, сервер один; TURN-сервера нет, поэтому за строгим NAT звонок из браузера может не установиться. Это не забытые пункты, а сознательные компромиссы на текущем масштабе.</p>
          </section>

          <section id="a-why" className="scroll-mt-22 border-t border-white/12 py-[clamp(38px,5vw,60px)]">
            <div className="mb-5.5 flex items-baseline gap-3.5">
              <span className="font-ap-pixel text-sm text-ap-accent">20</span>
              <h2 className="m-0 font-ap-display text-[clamp(21px,2.4vw,28px)] leading-[1.22] font-medium text-wrap-pretty">Зачем своя станция</h2>
            </div>
            <p className="m-0 mb-6 max-w-[64ch] text-[clamp(17px,1.5vw,19px)] leading-[1.62] text-white/86 text-wrap-pretty">Мини-АТС оператора умеет главное: «нажмите 1 — отдел продаж, нажмите 2 — бухгалтерия». Нам нужно было другое, и каждый пункт — это причина держать свой сервер, а не подключать услугу.</p>
            <div className="mb-6 grid max-w-[64ch] gap-3.5">
              <div className="grid grid-cols-[18px_minmax(0,1fr)] gap-x-3">
                <span className="font-ap-pixel text-sm text-ap-accent">·</span>
                <p className="m-0 text-[16.5px] leading-[1.66] text-white/82 text-wrap-pretty"><span className="font-semibold text-ap-ink">Режим по календарю</span> — не «рабочее/нерабочее», а семь праздничных сценариев с датой возвращения внутри текста</p>
              </div>
              <div className="grid grid-cols-[18px_minmax(0,1fr)] gap-x-3">
                <span className="font-ap-pixel text-sm text-ap-accent">·</span>
                <p className="m-0 text-[16.5px] leading-[1.66] text-white/82 text-wrap-pretty"><span className="font-semibold text-ap-ink">Свои голоса и тексты</span> — два синтезированных голоса, чередование по дням, а не одна запись на годы</p>
              </div>
              <div className="grid grid-cols-[18px_minmax(0,1fr)] gap-x-3">
                <span className="font-ap-pixel text-sm text-ap-accent">·</span>
                <p className="m-0 text-[16.5px] leading-[1.66] text-white/82 text-wrap-pretty"><span className="font-semibold text-ap-ink">Почта с расшифровкой</span> — запись приходит письмом, текст можно прочитать с телефона, не слушая минуту целиком</p>
              </div>
              <div className="grid grid-cols-[18px_minmax(0,1fr)] gap-x-3">
                <span className="font-ap-pixel text-sm text-ap-accent">·</span>
                <p className="m-0 text-[16.5px] leading-[1.66] text-white/82 text-wrap-pretty"><span className="font-semibold text-ap-ink">Звонок из браузера</span> — посетитель сайта нажимает кнопку и говорит, ничего не устанавливая</p>
              </div>
              <div className="grid grid-cols-[18px_minmax(0,1fr)] gap-x-3">
                <span className="font-ap-pixel text-sm text-ap-accent">·</span>
                <p className="m-0 text-[16.5px] leading-[1.66] text-white/82 text-wrap-pretty"><span className="font-semibold text-ap-ink">Данные у нас</span> — записи разговоров и номера не уходят третьей стороне</p>
              </div>
              <div className="grid grid-cols-[18px_minmax(0,1fr)] gap-x-3">
                <span className="font-ap-pixel text-sm text-ap-accent">·</span>
                <p className="m-0 text-[16.5px] leading-[1.66] text-white/82 text-wrap-pretty"><span className="font-semibold text-ap-ink">Журнал вызовов</span> — CDR и полный лог SIP лежат на своём диске, их можно разобрать до пакета</p>
              </div>
            </div>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Минусы честные: это сервер, который надо обновлять, и звук, который надо слушать ушами. Своя станция — история для тех, у кого есть человек, готовый раз в месяц на неё посмотреть. Если такого человека нет, подписка на оператора дешевле.</p>
          </section>

          <section id="a-path" className="scroll-mt-22 border-t border-white/12 py-[clamp(38px,5vw,60px)]">
            <div className="mb-5.5 flex items-baseline gap-3.5">
              <span className="font-ap-pixel text-sm text-ap-accent">30</span>
              <h2 className="m-0 font-ap-display text-[clamp(21px,2.4vw,28px)] leading-[1.22] font-medium text-wrap-pretty">Путь звонка</h2>
            </div>
            <p className="m-0 mb-6 max-w-[64ch] text-[clamp(17px,1.5vw,19px)] leading-[1.62] text-white/86 text-wrap-pretty">Входящий приходит по SIP-транку от АТС99. Дальше всё решает наш диалплан — файл, в котором записан сценарий обычным текстом. Из него же вызывается всё остальное: музыка, запись, письма.</p>
            <div className="mb-6">
              <CodeBlock
                label="Схема звонка"
                code={`звонящий ──► АТС99 (номер 378780) ──SIP-транк──► Asterisk на VPS
                                                     │
                                    приветствие по режиму дня
                                                     │
                                    ┌────────────────┴────────────────┐
                                    │                                 │
                          офис, внутр. 101                     сотовый, 25 с
                          (SPA2102), 20 с                  «нажмите 8»
                                    │                                 │
                                    └────────── не взяли ─────────────┘
                                                     │
                                    голосовая почта ──► письмо с расшифровкой

сайт aplicon.ru ──wss──► nginx ──► Asterisk ──► тот же офис 101`}
              />
            </div>
            <div className="mb-6 overflow-x-auto rounded-xl border border-white/14">
              <table className="w-full min-w-[560px] border-collapse text-[15px]">
                <thead>
                  <tr className="bg-ap-surface text-left">
                    <th className={th}>Что</th>
                    <th className={th}>Роль</th>
                    <th className={th}>Где живёт</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className={tdStrong}>АТС99</td>
                    <td className={tdBody}>Номер 378780 и SIP-транк на ss1.ats99.ru:5080</td>
                    <td className={tdMono}>оператор</td>
                  </tr>
                  <tr>
                    <td className={tdStrong}>Asterisk 22</td>
                    <td className={tdBody}>Сценарий, музыка, голосовая почта, CDR</td>
                    <td className={tdMono}>VPS</td>
                  </tr>
                  <tr>
                    <td className={tdStrong}>SPA2102</td>
                    <td className={tdBody}>Офисный аппарат, внутренний 101</td>
                    <td className={tdMono}>офис</td>
                  </tr>
                  <tr>
                    <td className={tdStrong}>nginx</td>
                    <td className={tdBody}>TLS-вход для звонка из браузера и страница прослушивания</td>
                    <td className={tdMono}>VPS</td>
                  </tr>
                  <tr>
                    <td className={tdStrong}>msmtp</td>
                    <td className={tdBody}>Отправка писем от имени станции</td>
                    <td className={tdMono}>VPS</td>
                  </tr>
                  <tr>
                    <td className={tdStrong}>Vosk</td>
                    <td className={tdBody}>Распознавание записи в текст, 88 МБ</td>
                    <td className={tdMono}>VPS</td>
                  </tr>
                  <tr>
                    <td className={tdStrong}>certbot</td>
                    <td className={tdBody}>Сертификат для домена виджета</td>
                    <td className={tdMono}>VPS</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Почему Asterisk, а не что-то более модное: он ставится одной командой из репозитория Ubuntu, лицензий не требует, и весь сценарий — текстовые конфиги. Через полгода никто не будет вспоминать, где нажималась галочка в чужой панели; а конфиг — вот он.</p>
            <div className="mb-6 max-w-[64ch] rounded-[14px] border border-white/[.09] bg-ap-surface p-[clamp(18px,2.4vw,24px)] text-[15.5px] leading-[1.66] text-white/82 text-wrap-pretty">Про звук сразу договоримся: телефонная линия — это 8 кГц и полоса примерно до 3,4 кГц. Любой студийный файл в трубке станет телефонным. Поэтому «сделать красиво» здесь означает не «записать в 48 кГц», а «не испортить то, что дойдёт до уха».</div>
          </section>

          <section id="a-schedule" className="scroll-mt-22 border-t border-white/12 py-[clamp(38px,5vw,60px)]">
            <div className="mb-5.5 flex items-baseline gap-3.5">
              <span className="font-ap-pixel text-sm text-ap-accent">40</span>
              <h2 className="m-0 font-ap-display text-[clamp(21px,2.4vw,28px)] leading-[1.22] font-medium text-wrap-pretty">Расписание и праздники</h2>
            </div>
            <p className="m-0 mb-6 max-w-[64ch] text-[clamp(17px,1.5vw,19px)] leading-[1.62] text-white/86 text-wrap-pretty">Приветствие зависит от того, когда звонят. Человек, который звонит в 19:40, должен услышать не «оставайтесь на линии», а когда именно его услышат. Поэтому текстов не один, а пять плюс праздничные.</p>
            <div className="mb-6 overflow-x-auto rounded-xl border border-white/14">
              <table className="w-full min-w-[560px] border-collapse text-[15px]">
                <thead>
                  <tr className="bg-ap-surface text-left">
                    <th className={th}>Режим</th>
                    <th className={th}>Когда играет</th>
                    <th className={th}>Что говорит</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className={tdStrong}>Рабочее время</td>
                    <td className={tdBody}>Пн–Пт, 9:00–18:00</td>
                    <td className={tdMono}>«Вас приветствует Апликон… оставайтесь на линии»</td>
                  </tr>
                  <tr>
                    <td className={tdStrong}>Вечер рабочего дня</td>
                    <td className={tdBody}>после 18:00, если завтра рабочий день</td>
                    <td className={tdMono}>«ждём вас завтра с 9 до 18»</td>
                  </tr>
                  <tr>
                    <td className={tdStrong}>Утро рабочего дня</td>
                    <td className={tdBody}>до 9:00</td>
                    <td className={tdMono}>«ждём вас сегодня с 9 до 18»</td>
                  </tr>
                  <tr>
                    <td className={tdStrong}>Нерабочее</td>
                    <td className={tdBody}>выходные и вечер перед выходным</td>
                    <td className={tdMono}>«ждём вас по будням с 9 до 18»</td>
                  </tr>
                  <tr>
                    <td className={tdStrong}>Праздники</td>
                    <td className={tdBody}>7 периодов календаря 2027</td>
                    <td className={tdMono}>поздравление, «в праздничные дни не работаем», дата возвращения</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Режим считает отдельный скрипт: раз в пять минут он смотрит на часы и производственный календарь, затем выставляет глобальные переменные Asterisk — какой файл играть, какой класс музыки подставить. Таймер вместо «посчитать на входе» выбран потому, что так режим переключается сам, даже если в этот момент никто не звонит, и первый же звонок после 18:00 получает правильный текст.</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">В праздничных текстах называется дата возвращения — «ждём вас 11 января», «ждём вас 24 февраля». Это дороже, чем одна фраза «в праздничные дни мы не работаем»: текстов семь, и в каждом своя дата. Зато звонящий не гадает, когда нам перезвонить.</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Календарь на 2028 год пока не утверждён, и в конфиге стоит заглушка. Это ровно тот случай, когда «настроили и забыли» не работает: раз в год файл надо открыть и поправить руками.</p>
          </section>

          <section id="a-voices" className="scroll-mt-22 border-t border-white/12 py-[clamp(38px,5vw,60px)]">
            <div className="mb-5.5 flex items-baseline gap-3.5">
              <span className="font-ap-pixel text-sm text-ap-accent">50</span>
              <h2 className="m-0 font-ap-display text-[clamp(21px,2.4vw,28px)] leading-[1.22] font-medium text-wrap-pretty">Голоса и приветствия</h2>
            </div>
            <p className="m-0 mb-6 max-w-[64ch] text-[clamp(17px,1.5vw,19px)] leading-[1.62] text-white/86 text-wrap-pretty">Двенадцать текстов в двух голосах — двадцать четыре файла. Синтез — Yandex SpeechKit, из репозитория одним скриптом: текст и голос на входе, ogg на выходе.</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Голос меняется по чётности дня: в чётные дни мужской, в нечётные женский. Это дешевле, чем записывать с диктором, и решает конкретную проблему: одно и то же приветствие через месяц перестают слышать и сотрудники, и постоянные клиенты. Смена тембра раз в день возвращает внимание без всякой логики «случайного выбора».</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Синтез проверяется машинно, а не на слух: каждый файл прогоняется через распознавание и сравнивается с исходным текстом. Причина простая — модель любит добавить перед фразой «Конечно, читаю:». На коротком приветствии это слышно сразу, на двадцати четырёх файлах — уже нет.</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Отдельная история — как мы испортили звук и починили. Сначала каждая фраза конвертировалась в 8 кГц, а потом микс сводился ещё раз — тоже в 8 кГц. Двойное преобразование съедало верх: голос звучал глухо и «шипел». Теперь всё собирается на 48 кГц, а в 8 кГц переводится один раз, в самом конце. И второе: музыка на удержании играла громче, чем под голосом, поэтому на стыке был слышимый скачок примерно на двадцать децибел. На слух это «вроде нормально», измерение показало разницу сразу.</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">
              Все двадцать четыре варианта мы выложили на отдельную страницу: там можно нажать и послушать,
              как звучит линия в рабочее время, вечером, в выходные и в каждый из праздников — в обоих
              голосах. Обсуждать тембр по описанию бесполезно: два нажатия понятнее страницы аргументов.
            </p>
            <div className="mb-6 max-w-[64ch] rounded-[14px] border border-white/[.09] bg-ap-surface p-[clamp(18px,2.4vw,24px)]">
              <div className="text-[15.5px] leading-[1.6] text-white/82">
                Страница собрана из тех же файлов, что играют звонящим: ничего не перезаписано «для сайта».
              </div>
              <Link href="/voices" className="mt-3 inline-block text-[15.5px] font-semibold text-ap-accent">
                Послушать все голоса →
              </Link>
            </div>
          </section>

          <section id="a-music" className="scroll-mt-22 border-t border-white/12 py-[clamp(38px,5vw,60px)]">
            <div className="mb-5.5 flex items-baseline gap-3.5">
              <span className="font-ap-pixel text-sm text-ap-accent">60</span>
              <h2 className="m-0 font-ap-display text-[clamp(21px,2.4vw,28px)] leading-[1.22] font-medium text-wrap-pretty">Музыка без разрыва</h2>
            </div>
            <p className="m-0 mb-6 max-w-[64ch] text-[clamp(17px,1.5vw,19px)] leading-[1.62] text-white/86 text-wrap-pretty">Под приветствием и на удержании — один и тот же трек, и удержание начинается ровно с того места, где закончилось приветствие. Поэтому нет ни «перезапуска» музыки, ни провала в тишину на стыке: человек слышит непрерывный фон, пока его вызванивают.</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Технически это значит, что файл удержания — не «музыка вообще», а музыка, обрезанная по длине конкретного приветствия. Приветствий двадцать четыре, значит и файлов удержания двадцать четыре; собираются автоматически, из того же трека.</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Ещё одна мелочь, которая слышна: у трека было затухание в конце. На каждом круге музыка уходила в тишину и начиналась заново — абонент на удержании решает, что связь прервалась. Затухание убрали.</p>
          </section>

          <section id="a-mobile" className="scroll-mt-22 border-t border-white/12 py-[clamp(38px,5vw,60px)]">
            <div className="mb-5.5 flex items-baseline gap-3.5">
              <span className="font-ap-pixel text-sm text-ap-accent">70</span>
              <h2 className="m-0 font-ap-display text-[clamp(21px,2.4vw,28px)] leading-[1.22] font-medium text-wrap-pretty">Переадресация на сотовый</h2>
            </div>
            <p className="m-0 mb-6 max-w-[64ch] text-[clamp(17px,1.5vw,19px)] leading-[1.62] text-white/86 text-wrap-pretty">Если в офисе не взяли за двадцать секунд, звонок уходит на сотовый. Для звонящего это незаметно: он всё время слышит музыку и не знает, что его перевели. Объявлений в его сторону нет — только музыка.</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Для того, кто берёт трубку на сотовом, всё иначе: сначала звучит «Звонок для Апликона. Нажмите восемь, чтобы соединиться», и только после нажатия устанавливается разговор. Так отсекаются случайные ответы, автоответчики и «алло» из кармана: если человек не нажал, звонящий попадает в голосовую почту, а не в тишину.</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Таймауты: офис — двадцать секунд, сотовый — двадцать пять. Оба вынесены в отдельный конфиг, который не перезаписывается при деплое: если завтра решим ждать дольше, это одна строка.</p>
          </section>

          <section id="a-vm" className="scroll-mt-22 border-t border-white/12 py-[clamp(38px,5vw,60px)]">
            <div className="mb-5.5 flex items-baseline gap-3.5">
              <span className="font-ap-pixel text-sm text-ap-accent">80</span>
              <h2 className="m-0 font-ap-display text-[clamp(21px,2.4vw,28px)] leading-[1.22] font-medium text-wrap-pretty">Голосовая почта с расшифровкой</h2>
            </div>
            <p className="m-0 mb-6 max-w-[64ch] text-[clamp(17px,1.5vw,19px)] leading-[1.62] text-white/86 text-wrap-pretty">Если не взяли ни в офисе, ни на сотовом, звонящий слышит «все заняты» и предложение оставить сообщение. Запись расшифровывается в текст и приходит письмом: номер, время, длительность, расшифровка и mp3.</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Распознавание — локальное, модель Vosk на 88 МБ прямо на сервере. Облачное было бы точнее, но запись содержит чужие персональные данные, и лишний посредник здесь ни к чему: текст нужен, чтобы понять суть с телефона, а не для протокола.</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Что пришлось чинить: распознавание слышало название компании как «облик он» — добавили словарь замен. И стандартная английская подсказка ящика («please leave your message after the tone») играла после нашей русской фразы: убрали флагом, оставив только русский текст и сигнал.</p>
          </section>

          <section id="a-queue" className="scroll-mt-22 border-t border-white/12 py-[clamp(38px,5vw,60px)]">
            <div className="mb-5.5 flex items-baseline gap-3.5">
              <span className="font-ap-pixel text-sm text-ap-accent">90</span>
              <h2 className="m-0 font-ap-display text-[clamp(21px,2.4vw,28px)] leading-[1.22] font-medium text-wrap-pretty">Заявки и сводка</h2>
            </div>
            <p className="m-0 mb-6 max-w-[64ch] text-[clamp(17px,1.5vw,19px)] leading-[1.62] text-white/86 text-wrap-pretty">В нерабочее время можно нажать «0» — придёт заявка «перезвоните», и тут же можно оставить сообщение. Сначала было «или-или», но на практике человек хочет и то, и другое: коротко попросить звонок, а если есть что сказать — сказать.</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Дальше — про уведомления. Письма, которые приходят в 23:40 и в шесть утра, всё равно не читают, а телефон от них дёргается. Поэтому вне рабочего времени события копятся в очереди на диске, и в 9:30 первого рабочего дня приходит одно письмо со всем сразу: заявки, записи, расшифровки, вложения. В рабочее время — сразу после звонка.</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Сводка уходит только в рабочий день: если календарь говорит «праздник», письмо подождёт следующего рабочего утра. Если сервер в 9:30 лежал, сводка уйдёт при первой проверке после подъёма — очередь хранится на диске, не в памяти.</p>
          </section>

          <section id="a-webrtc" className="scroll-mt-22 border-t border-white/12 py-[clamp(38px,5vw,60px)]">
            <div className="mb-5.5 flex items-baseline gap-3.5">
              <span className="font-ap-pixel text-sm text-ap-accent">100</span>
              <h2 className="m-0 font-ap-display text-[clamp(21px,2.4vw,28px)] leading-[1.22] font-medium text-wrap-pretty">Звонок из браузера</h2>
            </div>
            <p className="m-0 mb-6 max-w-[64ch] text-[clamp(17px,1.5vw,19px)] leading-[1.62] text-white/86 text-wrap-pretty">На сайте появилась кнопка: посетитель нажимает, разрешает микрофон и говорит с офисом. Ничего устанавливать не нужно, звонок идёт через браузер по WebRTC.</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Технически это отдельный поддомен с сертификатом, nginx, который терминирует TLS и проксирует WebSocket в Asterisk, и клиент на sip.js в самом сайте. Сертификат обязателен: без HTTPS браузер не даёт микрофон вообще.</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Компромисс, о котором стоит сказать вслух: пароль учётной записи для виджета лежит в собранном JavaScript — иначе браузер не сможет зарегистрироваться на станции. Поэтому учётка урезана до предела: из неё можно только позвонить в офис. Никаких исходящих в город, никаких других внутренних номеров. Даже если пароль вытащат, максимум — позвонят нам, то есть сделают то же самое, что набрать номер с обычного телефона.</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Чего нет: TURN-сервера. За строгим симметричным NAT — а это бывает в мобильных сетях — звонок может не установиться. На этот случай в виджете рядом с кнопкой всегда стоит номер офиса обычной ссылкой на дозвон.</p>
          </section>

          <section id="a-lessons" className="scroll-mt-22 border-t border-white/12 py-[clamp(38px,5vw,60px)]">
            <div className="mb-5.5 flex items-baseline gap-3.5">
              <span className="font-ap-pixel text-sm text-ap-accent">110</span>
              <h2 className="m-0 font-ap-display text-[clamp(21px,2.4vw,28px)] leading-[1.22] font-medium text-wrap-pretty">Грабли и итоги</h2>
            </div>
            <p className="m-0 mb-6 max-w-[64ch] text-[clamp(17px,1.5vw,19px)] leading-[1.62] text-white/86 text-wrap-pretty">Пять мест, где мы потеряли время — их стоит знать, если пойдёте тем же путём.</p>
            <div className="mb-6 overflow-x-auto rounded-xl border border-white/14">
              <table className="w-full min-w-[620px] border-collapse text-[15px]">
                <thead>
                  <tr className="bg-ap-surface text-left">
                    <th className={th}>Симптом</th>
                    <th className={th}>Причина</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className={tdStrong}>Номера на 9xx с офисного аппарата уходят в город</td>
                    <td className={tdBody}>правило 9S0 в dial plan ATA отправляет девятку сразу</td>
                  </tr>
                  <tr>
                    <td className={tdStrong}>Регистрация на транке молча не идёт</td>
                    <td className={tdBody}>systemd-resolved на 127.0.0.53 не резолвит имя оператора</td>
                  </tr>
                  <tr>
                    <td className={tdStrong}>ffmpeg падает с «Permission denied» в /tmp</td>
                    <td className={tdBody}>общий tmpfs с защитой от перезаписи чужих файлов</td>
                  </tr>
                  <tr>
                    <td className={tdStrong}>После русской фразы звучит английская подсказка</td>
                    <td className={tdBody}>стандартный набор подсказок ящика Asterisk</td>
                  </tr>
                  <tr>
                    <td className={tdStrong}>Исходящие на мобильные отбиваются</td>
                    <td className={tdBody}>сторона оператора: 603 Decline, cause 16</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Что дальше: TURN для звонка из браузера, резервирование (сейчас сервер один, и это единственная точка отказа), календарь на 2028 год, запись разговоров по требованию. Всё это — задачи на следующий заход, а не «недоделки»: у каждой своя цена, и на текущем объёме звонков мы её пока не платим.</p>
            <p className="m-0 mb-6 max-w-[64ch] text-[16.5px] leading-[1.68] text-white/82 text-wrap-pretty">Главный вывод после этой работы простой. Своя телефонная станция — это не «поставил и забыл», а сценарий, звук, письма и документация. Установка заняла вечер, но ценность появилась позже: когда понадобилось поменять текст приветствия, добавить праздник или объяснить коллеге, почему в январе звонок ведёт себя иначе. Всё это — коммиты, а не переписка с поддержкой.</p>
            <div className="mb-6 max-w-[64ch] rounded-[14px] border border-white/[.09] bg-ap-surface p-[clamp(18px,2.4vw,24px)] text-[15.5px] leading-[1.66] text-white/82 text-wrap-pretty">Инфраструктура тоже в git: конфиги, скрипты, звуки и пошаговая инструкция переезда. Сервер можно потерять — сценарий и голоса останутся.</div>
          </section>

          <section className="border-t border-white/12 py-[clamp(34px,4vw,52px)] pb-[clamp(64px,9vw,112px)]">
            <div className="flex flex-wrap gap-x-6 gap-y-3 text-[15.5px] font-semibold">
              <Link href="/blog" className="text-ap-accent">
                Другие статьи →
              </Link>
              <span className="text-white/30">·</span>
              <Link href="/contact" className="text-ap-accent">
                Обсудить свою телефонию →
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

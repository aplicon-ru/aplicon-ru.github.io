import type { Metadata, Viewport } from "next";
import { Unbounded, Manrope, Silkscreen } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import { A11Y_BOOT } from "@/components/A11ySettings";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import CallWidget from "@/components/CallWidget";
import { site } from "@/lib/content/site";
import MetrikaGate from "@/components/MetrikaGate";
import CookieBanner from "@/components/CookieBanner";

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const silkscreen = Silkscreen({
  variable: "--font-silkscreen",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const siteTitle = `${site.name} — разработка, исследование, обучение, инновации`;
const siteDescription =
  "Апликон — разработка, исследование, обучение, инновации. Продукты и проекты на 1С, Go, TypeScript/React. ООО «Апликон», ИНН 5610244039, ОГРН 1225600000526.";

export const metadata: Metadata = {
  metadataBase: new URL(`https://${site.domain}`),
  title: {
    default: siteTitle,
    template: `%s · ${site.name}`,
  },
  description: siteDescription,
  manifest: "/site.webmanifest",
  verification: {
    yandex: "a6bc26b522792243",
    google: "TOht-xRZFbf5ig94U_lwttgNlSm0Gzu345_ZcOXopj8",
  },
  // Превью ссылок в соцсетях и мессенджерах
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: `https://${site.domain}/`,
    siteName: site.name,
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Апликон — разработка, исследование, обучение, инновации",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/og-image.png"],
  },
  icons: {
    // SVG первым: Яндекс рекомендует SVG или 120×120 для фавиконки в выдаче
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48 64x64", type: "image/x-icon" },
      // 48/96/144 — Google рекомендует квадратные PNG, кратные 48
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-120.png", sizes: "120x120", type: "image/png" },
      { url: "/icon-144.png", sizes: "144x144", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    other: [{ rel: "mask-icon", url: "/safari-pinned-tab.svg", color: "#1A2430" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#1A2430",
};

// Schema.org Organization: связывает сайт с ООО «Апликон» (ИНН/ОГРН/КПП),
// чтобы поисковики не путали с одноимёнными организациями.
const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `https://${site.domain}/#organization`,
  name: site.legalName,
  alternateName: site.name,
  url: `https://${site.domain}/`,
  logo: `https://${site.domain}/logo-aplicon.svg`,
  email: site.email,
  telephone: site.phone,
  taxID: site.inn,
  sameAs: ["https://yandex.ru/maps/org/103248807700/"],
  identifier: [
    { "@type": "PropertyValue", propertyID: "ИНН", value: site.inn },
    { "@type": "PropertyValue", propertyID: "КПП", value: site.kpp },
    { "@type": "PropertyValue", propertyID: "ОГРН", value: site.ogrn },
  ],
  address: {
    "@type": "PostalAddress",
    postalCode: "460048",
    addressLocality: "Оренбург",
    streetAddress: "ул. Промышленная, зд. 5/4, помещение 6",
    addressCountry: "RU",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="ru"
      className={`${unbounded.variable} ${manrope.variable} ${silkscreen.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }}
        />
      </head>
      <body>
        <Script id="a11y-boot" strategy="beforeInteractive">
          {A11Y_BOOT}
        </Script>
        <div className="flex min-h-screen flex-col overflow-x-clip bg-ap-bg text-ap-ink text-base md:block">
          <SiteHeader />
          {/* На мобиле растягивается на весь остаток экрана, чтобы подвал
              не болтался в пустоте, а стоял у нижнего края при открытии
              (высота сама подстраивается под контент/экран). На десктопе
              (md:) — display:contents, обёртка выключена из раскладки,
              ничего не меняется. */}
          <div className="flex-1 md:contents">{children}</div>
          <SiteFooter />
        </div>
        <ScrollToTopButton />
        {/* Звонок из браузера: WebRTC → наша ВАТС (vats.aplicon.ru) → офисный аппарат */}
        <CallWidget phone={site.phone} />
        <MetrikaGate />
        <CookieBanner />
      </body>
    </html>
  );
}

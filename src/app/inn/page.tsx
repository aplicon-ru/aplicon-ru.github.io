import type { Metadata } from "next";
import Requisites from "@/components/Requisites";

/**
 * Короткая ссылка на реквизиты: aplicon.ru/inn — её удобно диктовать и вставлять
 * в письма контрагентам. Канонической остаётся /legal, чтобы поисковики не
 * считали это дублем.
 */
export const metadata: Metadata = {
  title: "Реквизиты",
  description:
    "Реквизиты ООО «Апликон»: ИНН, КПП, ОГРН, банковские счета и адреса — короткая ссылка aplicon.ru/inn.",
  alternates: { canonical: "/legal/" },
};

export default function InnPage() {
  return (
    <main>
      <Requisites breadcrumbLabel="Реквизиты" />
    </main>
  );
}

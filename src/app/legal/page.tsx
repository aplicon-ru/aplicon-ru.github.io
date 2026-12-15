import type { Metadata } from "next";
import Requisites from "@/components/Requisites";

export const metadata: Metadata = {
  title: "О компании и реквизиты",
  description:
    "Реквизиты ООО «Апликон» (Оренбург): ИНН 5610244039, КПП 561001001, ОГРН 1225600000526, адрес, банк, телефон и почта.",
};

export default function LegalPage() {
  return (
    <main>
      <Requisites />
    </main>
  );
}

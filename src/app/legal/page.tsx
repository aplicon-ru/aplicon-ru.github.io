import type { Metadata } from "next";
import Requisites from "@/components/Requisites";

export const metadata: Metadata = { title: "О компании и реквизиты" };

export default function LegalPage() {
  return (
    <main>
      <Requisites />
    </main>
  );
}

import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import VoicesList from "@/components/VoicesList";

export const metadata: Metadata = {
  title: "Голоса нашей АТС",
  description:
    "Двенадцать сценариев приветствия в двух голосах: как звучит наша телефония в рабочее время, вечером и в праздники.",
};

export default function VoicesPage() {
  return (
    <main>
      <Breadcrumbs items={[{ label: "Блог", href: "/blog" }, { label: "Голоса АТС" }]} maxWidth="max-w-[1140px]" />
      <VoicesList />
    </main>
  );
}

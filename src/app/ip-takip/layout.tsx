import ToolSchema from "@/components/ToolSchema";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "IP Değişim Takibi — Tarayıcı Sekmesinde Canlı Kontrol",
  description: "Sekme açıkken genel IP adresinizin değişimini dakikada bir kontrol edin. Sunucu taraflı veya arka plan bildirimi içermez.",
  alternates: {
    languages: { tr: "https://ipbulucu.org/ip-takip/", en: "https://ipbulucu.org/en/ip-tracker/" },
    canonical: "https://ipbulucu.org/ip-takip/",
  },
  twitter: { card: "summary" },
  openGraph: {
    locale: "tr_TR",
    title: "IP Değişim Takibi — Tarayıcı Sekmesinde Canlı Kontrol",
    description: "Sekme açıkken genel IP adresinizin değişimini dakikada bir kontrol edin. Sunucu taraflı veya arka plan bildirimi içermez.",
    url: "https://ipbulucu.org/ip-takip/",
    siteName: "IPBulucu.org",
    type: "website",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>
    <ToolSchema path="/ip-takip/" name={String(metadata.title)} description={String(metadata.description)} features={["Sekmede IP takibi", "Adres değişim sayacı"]}/>
    {children}
  </>;
}

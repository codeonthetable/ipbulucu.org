import ToolSchema from "@/components/ToolSchema";
import type { Metadata } from "next";
import HomePageClient from "./HomePageClient";
import { HOME_FAQS } from "@/lib/seo-data";

const title = "IP Adresim Nedir? Genel IP Numaramı Öğren | IP Bulucu";
const description = "İnternete bağlandığınız IPv4 veya IPv6 adresini görün ve kopyalayın. Wi-Fi, mobil veri veya VPN değiştiğinde genel IP adresinizin değişip değişmediğini kontrol edin.";
const url = "https://ipbulucu.org/";
export const metadata: Metadata = {
  title, description,
  openGraph: { title, description, url, siteName: "IPBulucu.org", type: "website", locale: "tr_TR" },
  twitter: { card: "summary", title, description },
  alternates: {
    canonical: url,
    languages: { tr: "https://ipbulucu.org/", en: "https://ipbulucu.org/en/" },
  },
};

export default async function HomePage() {
  return <>
    <ToolSchema path="/" name={title} description={description} features={["Genel IP adresi", "Bağlantı değişikliği kontrolü", "IP sorgulama", "Giriş IP’sini yerel karşılaştırma"]}/>
    <HomePageClient faqs={HOME_FAQS} />
  </>;
}


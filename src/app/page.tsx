import ToolSchema from "@/components/ToolSchema";
import type { Metadata } from "next";
import HomePageClient from "./HomePageClient";
import { HOME_FAQS } from "@/lib/seo-data";

const title = "IP Adresim Nedir? IP Sorgulama ve IP Bulma | IP Bulucu";
const description = "Genel IP adresinizi görün ve kopyalayın. Bir IP adresinin sağlayıcısını ve yaklaşık konumunu sorgulayın, web sitesinin IPv4 ve IPv6 kayıtlarını karşılaştırın.";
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
    <ToolSchema path="/" name={title} description={description} features={["Genel IP adresi", "IP sorgulama", "Giriş IP’sini yerel karşılaştırma"]}/>
    <HomePageClient faqs={HOME_FAQS} />
  </>;
}


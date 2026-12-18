import type { Metadata } from "next";
import HomePageClient from "./HomePageClient";
import { HOME_FAQS } from "@/lib/seo-data";

export const metadata: Metadata = {
  title: "IP Adresim Nedir? IP Adresimi Öğren ve Kopyala | IP Bulucu",
  description: "Genel IP adresinizi görün ve kopyalayın. Bağlantınızın IPv4 mü IPv6 mı olduğunu öğrenin. Wi-Fi, mobil veri veya VPN değişince IP’nizi yeniden kontrol edin.",
  alternates: {
    canonical: "https://ipbulucu.org/",
    languages: { tr: "https://ipbulucu.org/", en: "https://ipbulucu.org/en/" },
  },
};

export default async function HomePage() {
  return <HomePageClient faqs={HOME_FAQS} />;
}


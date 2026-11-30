import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Whois Sorgulama – Alan Adı Kaydı ve IP Tahsis Bilgileri",
  description: "Alan adı için tescil firması, kayıt tarihleri ve ad sunucularını, IP için tahsis edilen ağı sorgulayın. .tr alan adları için resmî TRABİS sorgusuna ulaşın.",
  alternates: {
    canonical: "https://ipbulucu.org/whois/",
  },
  openGraph: {
    title: "Whois Sorgulama – Alan Adı Kaydı ve IP Tahsis Bilgileri",
    description: "Alan adı için tescil firması, kayıt tarihleri ve ad sunucularını, IP için tahsis edilen ağı sorgulayın. .tr alan adları için resmî TRABİS sorgusuna ulaşın.",
    url: "https://ipbulucu.org/whois/",
    siteName: "IPBulucu.org",
    type: "website",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

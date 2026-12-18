import ToolSchema from "@/components/ToolSchema";
import { Metadata } from "next";
import HomePageClient from "../HomePageClient";
import { EN_HOME_FAQS } from "@/lib/i18n/translations";

const title = "What Is My IP Address? IP Lookup and Location | IP Bulucu";
const description = "See your public IP, ISP and approximate location. Look up an IP or website, compare IPv4 and IPv6 records and check a sign-in address locally.";
const url = "https://ipbulucu.org/en/";
export const metadata: Metadata = {
  title, description,
  openGraph: { title, description, url, siteName: "IPBulucu.org", type: "website", locale: "en_US" },
  twitter: { card: "summary", title, description },
  alternates: {
    canonical: url,
    languages: { tr: "https://ipbulucu.org/", en: "https://ipbulucu.org/en/" },
  },
};

export default async function EnglishHomePage() {
  return <>
    <ToolSchema path="/en/" name={title} description={description} features={["Public IP address", "IP location lookup", "Local IP comparison"]}/>
    <HomePageClient faqs={EN_HOME_FAQS} lang="en" />
  </>;
}

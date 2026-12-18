import ToolSchema from "@/components/ToolSchema";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Public IP Change Monitor — In-Tab Checks",
  description: "Monitor public IP changes while this browser tab remains open. Checks once per minute; no background push notifications.",
  alternates: {
    languages: { tr: "https://ipbulucu.org/ip-takip/", en: "https://ipbulucu.org/en/ip-tracker/" },
    canonical: "https://ipbulucu.org/en/ip-tracker/",
  },
  twitter: { card: "summary" },
  openGraph: {
    locale: "en_US",
    title: "Public IP Change Monitor — In-Tab Checks",
    description: "Monitor public IP changes while this browser tab remains open. Checks once per minute; no background push notifications.",
    url: "https://ipbulucu.org/en/ip-tracker/",
    siteName: "IPBulucu.org",
    type: "website",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>
    <ToolSchema path="/en/ip-tracker/" name={String(metadata.title)} description={String(metadata.description)} features={["In-tab IP monitoring", "Address change counter"]}/>
    {children}
  </>;
}

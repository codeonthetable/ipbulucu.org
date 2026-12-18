import { generateWebApplicationSchema } from "@/lib/schemas";

export default function ToolSchema({path, name, description, features}: {
  path: string; name: string; description: string; features: string[];
}) {
  const { sameAs, ...base } = generateWebApplicationSchema({ name, description, url: "https://ipbulucu.org" + path });
  const schema = { ...base, inLanguage: path.startsWith("/en/") ? "en" : "tr", featureList: features };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(schema).replace(/</g, "\\u003c")}}/>;
}

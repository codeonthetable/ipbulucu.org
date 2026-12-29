import { CITIES_DATA } from "@/lib/seo-data";
import type { Metadata } from "next";
import Link from "next/link";
import PublicIpLookup from "@/components/PublicIpLookup";
import ToolSchema from "@/components/ToolSchema";
import FaqAccordion from "@/components/FaqAccordion";

import { generateBreadcrumbSchema, generateFaqSchema } from "@/lib/schemas";

const url = "https://ipbulucu.org/ip-den-adres-bulma/";
const title = "IP’den Konum Bulma – IP Adresini Haritada Sorgula";
const description = "Bir IP adresinin yaklaşık konumunu haritada görün. Ülkeyi, varsa şehri ve internet sağlayıcısını öğrenin. IP sorgusu ev veya sokak adresini göstermez.";

export const metadata: Metadata = {
  title, description,
  twitter: { card: "summary", title, description },
  alternates: { canonical: url },
  openGraph: { title, description, url, locale: "tr_TR", type: "website" },
};

const questions = [
  { question: "IP adresinden ev adresi bulunur mu?", answer: "Halka açık IP kayıtlarında abonenin adı, sokağı veya kapı numarası yer almaz. Haritadaki nokta, sağlayıcının IP bloğu için bildirdiği yaklaşık konumdur." },
  { question: "IP konumum neden başka şehirde görünüyor?", answer: "Mobil operatörünüz trafiği başka bir şehirden internete çıkarabilir. Bir VPN kullanıyorsanız görünen konum VPN sunucusuna ait olabilir. Haritayı yakınlaştırmak konum doğruluğunu artırmaz." },
  { question: "Alan adı girersem kimin konumunu görürüm?", answer: "Alan adının çözümlendiği sunucunun veya içerik dağıtım ağının IP kaydını görürsünüz. Bu kayıt site sahibinin ya da ziyaretçinin bulunduğu yeri göstermez." },
];

export default function IpLocationPage() {
  return <article className="mx-auto max-w-4xl space-y-7">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([generateBreadcrumbSchema([{name: "Ana sayfa", url: "/"}, {name: "IP adresinden konum bulma", url}]), generateFaqSchema(questions)]) }} />
    <ToolSchema path="/ip-den-adres-bulma/" name={title} description={description} features={["Yaklaşık konum haritası", "Yerel IP adreslerini ayırt etme", "IPv4 ve IPv6 kayıtlarını karşılaştırma"]} />
    <header className="space-y-3">
      <h1 className="text-3xl font-bold tracking-tight md:text-5xl">IP adresinden konum bulma</h1>
      <p>Ülke ve varsa şehir bilgisini görmek için bir IP adresi girin. Kendi bağlantınız için “IP adresim” düğmesine basın. Harita, koordinat varsa ağın yaklaşık konumunu gösterir.</p>
    </header>
    <PublicIpLookup searchFirst acceptUrl domainLookup title="IP konumunu sorgula" placeholder="IPv4, IPv6 veya site adresi" buttonLabel="Konumu bul" />
    <section className="space-y-3 leading-relaxed" aria-labelledby="konum-sonucu">
      <h2 id="konum-sonucu" className="text-2xl font-bold">Haritadaki konum neyi gösterir?</h2>
      <dl className="space-y-3">
        <div>
          <dt className="font-semibold">Bir site için birden fazla adres çıktı</dt>
          <dd>Site adını sorguladıktan sonra “IPv4 ve IPv6 kayıtlarını karşılaştır” düğmesine basın. Listeden bir adres seçtiğinizde harita ve sağlayıcı bilgileri o adrese göre yenilenir. Aynı site farklı şehirlerdeki sunuculardan yanıt verebilir.</dd>
        </div>
        <div>
          <dt className="font-semibold">Adres yerel ağda kullanılıyor</dt>
          <dd>Farklı evlerdeki cihazlar aynı yerel adresi kullanabilir. Bu numaradan şehir belirlenemez. <Link href="/ip-tespit-etme/#adres-turu" className="underline">Adres türünü cihazınızda kontrol edin</Link>.</dd>
        </div>
        <div>
          <dt className="font-semibold">Ülke görünüyor ama harita yok</dt>
          <dd>Kaynak koordinat vermediyse haritaya işaret koymayız. Sağlayıcı ve ülke bilgisi tek başına bir kişinin konumunu belirlemez.</dd>
        </div>
      </dl>
    </section>
    <section aria-labelledby="city-guides" className="space-y-3">
      <h2 id="city-guides" className="text-xl font-bold">IP konumum neden başka bir şehirde görünüyor?</h2>
      <p>Telefonunuzda önce Wi-Fi ile, sonra mobil veriyle “IP adresim” düğmesine basın. Şehir değişiyorsa iki bağlantının ağ çıkışlarını farklı yerlerde görüyor olabilirsiniz. İl adının aynı kalması da fiziksel konumunuzu doğrulamaz.</p>
      <details className="rounded-xl border border-slate-300 p-4 dark:border-slate-700">
        <summary className="cursor-pointer font-semibold">Sonuçta görünen ili haritada inceleyin ({CITIES_DATA.length} il)</summary>
        <p className="mt-3 text-sm">İl haritası karşılaştırma içindir. Seçiminiz IP sorgusunu veya sonucunu değiştirmez.</p>
        <ul className="mt-3 grid grid-cols-2 gap-x-4 sm:grid-cols-3 md:grid-cols-4">
          {[...CITIES_DATA].sort((a,b) => a.name.localeCompare(b.name, "tr")).map(city => (
            <li key={city.slug}>
              <Link prefetch={false} className="block py-2.5 text-blue-700 underline dark:text-blue-300" href={`/sehir/${city.slug}/`}>{city.name}</Link>
            </li>
          ))}
        </ul>
      </details>
    </section>
    <FaqAccordion items={questions} />
    <nav aria-label="İlgili araçlar" className="flex flex-wrap gap-5 text-blue-600 underline">
      <Link href="/">Kendi IP adresimi öğren</Link><Link href="/ip-sorgulama/">IP ve operatör sorgulama</Link>
      <Link href="/ip-tespit-etme/">Telefonda ve bilgisayarda IP bulma</Link>
    </nav>
  </article>;
}

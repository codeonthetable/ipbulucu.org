import ToolSchema from "@/components/ToolSchema";
import type { Metadata } from "next";
import Link from "next/link";
import ConnectionAddress from "@/components/ConnectionAddress";
import PublicIpLookup from "@/components/PublicIpLookup";
import AdPlaceholder from "@/components/AdPlaceholder";
import FaqAccordion from "@/components/FaqAccordion";
import { generateBreadcrumbSchema } from "@/lib/schemas";

const url = "https://ipbulucu.org/ip-sorgulama/";
const title = "IP Adresi Sorgulama – Konum, Sağlayıcı ve Site IP’si | IP Bulucu";
const description = "IP adresini veya alan adını sorgulayın. Ağın sağlayıcısını ve yaklaşık konumunu haritada görün. Bir web sitesinin IPv4 ve IPv6 kayıtlarını karşılaştırın.";
export const metadata: Metadata = {
  title, description,
  twitter: { card: "summary", title, description },
  alternates: { canonical: url },
  openGraph: { title, description, url, locale: "tr_TR", type: "website" },
};
const questions = [
  { question: "IP adresi kime ait?", answer: "Sağlayıcı, kuruluş ve ASN alanları IP bloğunu işleten ağı tanımlar. Bir ev bağlantısında bunlar genellikle operatöre aittir. Abonenin adı ve açık adresi bu kayıtta yer almaz." },
  { question: "Alan adıyla IP adresi nasıl bulunur?", answer: "Kutuya alan adını yazın veya bağlantıyı yapıştırıp Sorgula’ya basın. Sonuçta çözümlenen genel IP adresini görürsünüz. Birden fazla sunucu veya içerik dağıtım ağı kullanan siteler farklı zamanlarda farklı adreslere çözümlenebilir." },
  { question: "Modemde gördüğüm IP ile buradaki IP neden farklı?", answer: "Wi-Fi ayarlarında cihazın yerel adresi görünür. Burada ise internete çıkarken görünen genel adresi sorgularsınız. Mobil ağ, VPN veya operatörün adres paylaşımı da hangi genel IP'nin göründüğünü etkileyebilir." },
];
const breadcrumb = generateBreadcrumbSchema([{ name: "Ana sayfa", url: "/" }, { name: "IP sorgulama", url }]);
export default function IpLookupPage() {
  return <article className="mx-auto max-w-4xl space-y-5">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    <ToolSchema path="/ip-sorgulama/" name={title} description={description} features={["IP ve alan adı sorgulama", "Yaklaşık konum haritası", "IPv4 ve IPv6 karşılaştırma"]}/>
    <header className="space-y-3">
      <h1 className="text-3xl font-bold tracking-tight md:text-5xl">IP adresi sorgulama</h1>
      <p>Bir IPv4 veya IPv6 adresi girerek sağlayıcıyı ve yaklaşık konumu öğrenin. Bir site adı girerseniz sitenin IP adreslerini ayrı ayrı inceleyebilirsiniz.</p>
    </header>
    <PublicIpLookup searchFirst acceptUrl domainLookup title="IP veya web sitesi sorgula" placeholder="IPv4, IPv6, alan adı veya bağlantı" buttonLabel="Sorgula" />
    <ConnectionAddress />
    <section className="space-y-3 leading-relaxed">
      <h2 className="text-2xl font-bold">IP sorgulama nedir?</h2>
      <p>IP sorgulama, bir internet adresinin hangi ağda kullanıldığını ve tahmini konumunu gösterir. Bir site adı girdiğinizde önce DNS üzerinden adres bulunur. Sağlayıcı ve konum bilgileri bu adrese göre alınır.</p>
      <h3 className="text-xl font-semibold">Giriş uyarısında başka şehir görünüyor. Nasıl kontrol ederim?</h3>
      <ol className="list-decimal space-y-2 pl-5">
        <li>Önce <a href="#ip-match" className="underline">kayıttaki IP ile bağlantınızın adresini karşılaştırın</a>. IPv6 adreslerinde kısaltmalar farklı görünse de araç sayısal değeri karşılaştırır.</li>
        <li>O saatte kullandığınız ağı düşünün. Mobil bağlantınız başka bir şehirden internete çıkabilir. Sağlayıcıyı öğrenmek isterseniz adresi üstteki sorgu alanına girin.</li>
        <li>Girişin size ait olup olmadığını değerlendirirken hesabın etkinlik geçmişindeki cihaz ve saati de kontrol edin. IP eşleşmesi tek başına yeterli değildir.</li>
      </ol>
    </section>
    <section className="space-y-3 leading-relaxed">
      <h2 className="text-2xl font-bold">IP sorgulama sonucunda hangi bilgi neyi gösterir?</h2>
      <dl className="divide-y divide-slate-200 dark:divide-slate-800">
        <div className="py-3"><dt className="font-bold">IP adresi ve sürümü</dt><dd>Bir site adı girdiyseniz ilk sonuç sunucumuzun bulduğu tek bir adrestir. “IP adresim” düğmesi ise kendi bağlantınızı sorgular. <a href="/" className="underline">Genel IP adresinizi kopyalayın</a>.</dd></div>
        <div className="py-3"><dt className="font-bold">Sağlayıcı, kuruluş ve ASN</dt><dd>ASN, ağın numarasıdır. Marka ile ağı işleten şirketin adı farklı olabilir. Örneğin bir sitenin IP’sinde sitenin adı yerine barındırma şirketini görebilirsiniz.</dd></div>
        <div className="py-3"><dt className="font-bold">Şehir ve harita</dt><dd>Mobil veri veya VPN kullanırken başka bir şehir görünebilir. Haritadaki nokta ağın tahmini konumunu gösterir. Konum verisi alınamadığında IP sonucu yine kullanılabilir.</dd></div>
      </dl>
    </section>
    <section className="space-y-4 leading-relaxed">
      <h2 className="text-2xl font-bold">Bir web sitesinin IP adresi nasıl bulunur?</h2>
      <p>Sitenin bağlantısını kutuya yapıştırın ve Sorgula’ya basın. Örneğin <strong>https://ipbulucu.org/araclar/</strong> için yalnızca <strong>ipbulucu.org</strong> sorgulanır. Araç önce IPv4 adresini arar. IPv4 kaydı yoksa IPv6 adresini kontrol eder. Elinizde zaten bir IPv4 veya IPv6 adresi varsa doğrudan onu girebilirsiniz.</p>
      <p>Alan adı sorgusundan sonra <strong>IPv4 ve IPv6 kayıtlarını karşılaştır</strong> düğmesini kullanın. A kayıtları IPv4, AAAA kayıtları IPv6 adreslerini verir. Listeden bir adres seçerek o adresin sağlayıcısını ve yaklaşık konumunu inceleyin. <Link href="/dns-sorgulama/" className="underline">Diğer DNS kayıtlarına bakın</Link>.</p>
      <h3 className="text-xl font-semibold">Örnek sorgu sonucu nasıl okunur?</h3>
      <p><time dateTime="2026-11-25">25 Kasım 2026</time> tarihinde kendi alan adımızı sorguladık. Konum ve ağ verisini sağlayan ipwho.is, ülkeyi <strong>Türkiye</strong>, sağlayıcıyı <strong>IHS Kurumsal Teknoloji Hizmetleri A.S</strong>, ağ numarasını <strong>AS49126</strong> olarak döndürdü. Bunlar o gün çözümlenen sunucu adresine ait kayıtlardır. Site sahibinin veya ziyaretçinin yaşadığı yeri göstermez. Barındırma hizmeti değişirse aynı sorgunun yanıtı da değişebilir.</p>
    </section>
    <section className="space-y-3 leading-relaxed">
      <h2 className="text-2xl font-bold">Elimdeki IP adresi kime ait?</h2>
      <p>Bir bağlantı kaydındaki IP’yi sorguluyorsanız önce <strong>servis sağlayıcısı</strong> ve <strong>ASN</strong> alanlarına bakın. Bir ev bağlantısında operatör, bir web sunucusunda barındırma şirketi, VPN bağlantısında ise çıkış ağının adı görünebilir. Tek bir IP birden çok abone tarafından paylaşılabilir.</p>
      <p>Bir web sitesi içerik dağıtım ağı kullanıyorsa sonuçta asıl sunucunun yerine size yanıt veren ağ görünebilir. IP bloğunun hangi kuruluşa kayıtlı olduğunu ayrıca <a href="https://stat.ripe.net/" className="text-blue-600 underline">RIPEstat</a> üzerinden kontrol edebilirsiniz. Şehir bilgisi ayrı bir coğrafi tahmindir. Bir ağ kaydı ile haritadaki nokta farklı soruları yanıtlar.</p>
    </section>
    <AdPlaceholder slotId="sorgulama-top" format="leaderboard" />
    <FaqAccordion items={questions} />
    <nav aria-label="İlgili araçlar" className="flex flex-wrap gap-5 text-blue-600 underline">
      <Link href="/">IP adresim nedir?</Link><Link href="/ip-den-adres-bulma/">IP’den konum bulma</Link>
      <Link href="/ip-tespit-etme/">Cihazımda IP adresini bulma</Link><Link href="/cgnat-nedir-nasil-anlasilir/">CGNAT kontrolü</Link>
    </nav>
  </article>;
}

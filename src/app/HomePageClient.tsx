"use client";

import Link from "next/link";
import PublicIpLookup from "@/components/PublicIpLookup";
import FaqAccordion from "@/components/FaqAccordion";
import SeoContentSection from "@/components/SeoContentSection";

type HomeProps = {
  faqs: { question: string; answer: string }[];
  lang?: "tr" | "en";
};

export default function HomePageClient({ faqs, lang = "tr" }: HomeProps) {
  const turkish = lang === "tr";
  return <div className="space-y-8">
    {!turkish && <h1 className="sr-only">IP lookup and network tools</h1>}
    <PublicIpLookup lang={lang} showDetails acceptUrl={turkish} primaryHeading={turkish}>
      {turkish && <section aria-labelledby="cihazimdaki-ip" className="max-w-3xl space-y-4 leading-relaxed">
        <h2 id="cihazimdaki-ip" className="scroll-mt-24 text-2xl font-bold">Cihazımdaki IP adresi neden farklı?</h2>
        <p>Bu sayfanın üstünde internete çıkarken kullandığınız adresi görürsünüz. Evde aynı Wi-Fi ağına bağlı bir telefon ve bilgisayar, internette aynı IPv4 adresiyle görünebilir. Modem, gelen yanıtları her cihazın ağ içindeki adresine iletir.</p>
        <p>Bir hizmet sizden erişim izni için IP istiyorsa o hizmete bağlanacağınız ağdayken üstteki genel adresi kopyalayın. Evde bir bilgisayara yerel ağdan bağlanacaksanız o bilgisayarın ağ ayarlarındaki adresi kullanın.</p>
        <h3 className="text-xl font-semibold">Telefonumun veya bilgisayarımın ağ adresini nerede görürüm?</h3>
        <dl className="space-y-3">
          <div><dt className="font-semibold">Android</dt><dd>Ayarlar’dan bağlı olduğunuz Wi-Fi ağının ayrıntılarını açın. “IP adresi” satırına bakın. Pixel’de yol Ağ ve internet → İnternet üzerinden geçer. Diğer modellerde Wi-Fi, “Bağlantılar” altında olabilir.</dd></div>
          <div><dt className="font-semibold">iPhone</dt><dd>Ayarlar → Wi-Fi bölümünde bağlı ağın yanındaki bilgi düğmesine dokunun. IPv4 Adresi bölümünde “IP Adresi” satırı telefona, “Yöneltici” satırı modeme aittir.</dd></div>
          <div><dt className="font-semibold">Windows</dt><dd>Komut İstemi’nde <code>ipconfig</code> yazın. Kullandığınız Wi-Fi veya Ethernet bağdaştırıcısının altında “IPv4 Adresi” satırını okuyun. “Varsayılan Ağ Geçidi” yönelticinin adresidir.</dd></div>
          <div><dt className="font-semibold">Mac</dt><dd>Sistem Ayarları → Ağ bölümünde etkin bağlantıyı seçin. Ayrıntılar → TCP/IP altında bu bağlantının IPv4 ve varsa IPv6 adreslerini görebilirsiniz.</dd></div>
        </dl>
        <p><Link href="/ip-tespit-etme/" className="text-blue-600 underline">Cihaz ve modem IP adresini bulma rehberi</Link></p>
        <h3 className="text-xl font-semibold">Wi-Fi, mobil veri veya VPN arasında geçince adresim değişti mi?</h3>
        <p>Bu sekmeyi açık bırakın. Bağlantıyı değiştirip üstteki “IP adresimi yeniden kontrol et” düğmesine dokunun. İki kontrolde aynı adresin görünmesi tek başına statik IP kullandığınızı göstermez.</p>
      </section>}
    </PublicIpLookup>
    {turkish ? <details className="rounded-xl border p-4">
      <summary className="cursor-pointer font-semibold">Teknik ayrıntılar: DNS, ağ kayıtları ve terminalden IP sorgulama</summary>
      <SeoContentSection lang={lang} />
    </details> : <SeoContentSection lang={lang} />}
    <FaqAccordion items={faqs}
      title={turkish ? "Sıkça sorulan sorular" : "Frequently asked questions"}
      subtitle={turkish ? "Genel IP, yaklaşık konum ve ağ hakkında temel bilgiler." : "Public IP, approximate location and network basics."} />
  </div>;
}

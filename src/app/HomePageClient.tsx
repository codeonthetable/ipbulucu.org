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
        <h2 className="text-2xl font-bold">IP adresi nedir? Hangi adresi kullanmalıyım?</h2>
        <p>IP adresi, ağdaki verilerin nereye iletileceğini belirleyen sayısal adrestir. Bu sayfadaki <strong>genel IP</strong>, bağlantınızın sunucumuza ulaşırken kullandığı adrestir. Aynı Wi-Fi ağına bağlı cihazlar internete tek bir IPv4 adresiyle çıkabilir.</p>
        <dl className="divide-y divide-slate-200 dark:divide-slate-800">
          <div className="py-3"><dt className="font-bold">İş yerim uzaktan erişim için IP adresimi istedi.</dt>
            <dd>Erişim sağlayacağınız ağa bağlanın. İşiniz için VPN gerekiyorsa önce onu açın. Üstteki adresi yeniden kontrol edip kopyalayın. Bazı VPN’ler yalnızca şirket trafiğini yönlendirir, bu durumda iş yeriniz farklı bir adres görebilir.</dd></div>
          <div className="py-3"><dt className="font-bold">Evdeki yazıcıyı veya bilgisayarı bulmak istiyorum.</dt>
            <dd>Aynı ağdaki cihazın yerel IP adresini kullanın. Bilgisayarınızın ağ geçidi satırı yönlendiriciye aittir. <Link className="text-blue-700 dark:text-blue-300 underline" href="/ip-tespit-etme/">Telefon ve bilgisayarda yerel IP adresini bulun</Link>.</dd></div>
          <div className="py-3"><dt className="font-bold">Bir sitenin hangi IP adresine yönlendiğini merak ediyorum.</dt>
            <dd><Link className="text-blue-700 dark:text-blue-300 underline" href="/ip-sorgulama/">IP sorgulama</Link> aracına alan adını yazın. Aynı sitenin IPv4 ve IPv6 adresleri farklı olabilir.</dd></div>
        </dl>
        <h2 id="cihazimdaki-ip" className="scroll-mt-24 text-2xl font-bold">Cihazımdaki IP adresi neden farklı?</h2>
        <p>Telefonun Wi-Fi ayarlarında ev ağındaki adresi, burada ise internete çıkış adresini görebilirsiniz. Modemdeki WAN adresi de farklıysa operatör adres paylaşımı kullanıyor olabilir. <Link href="/cgnat-nedir-nasil-anlasilir/" className="underline">WAN ve genel IPv4 adresini karşılaştırın</Link>.</p>
        <h3 className="text-xl font-semibold">VPN açınca IP adresim değişti mi?</h3>
        <p>Bu sekmeyi açık tutun. VPN’i açtıktan sonra “IP adresimi yeniden kontrol et” düğmesine basın. Önceki adresle karşılaştırmayı bu sekmede yaparız. Aynı adresi görmek bağlantının statik olduğunu kanıtlamaz.</p>
        <h3 className="text-xl font-semibold">Başka bir site neden farklı IP gösteriyor?</h3>
        <p>Önce adresin yanındaki IPv4 veya IPv6 etiketine bakın. İki bağlantı türünü de destekleyen bir ağda bir siteye IPv4, diğerine IPv6 ile ulaşabilirsiniz. Bu sayfada yalnızca bize ulaşan bağlantının sürümü gösterilir.</p>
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

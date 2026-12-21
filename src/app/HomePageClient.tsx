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
    <PublicIpLookup lang={lang} showDetails acceptUrl primaryHeading>
      {turkish && <section aria-labelledby="ip-numaram" className="max-w-3xl space-y-4 leading-relaxed">
        <h2 id="ip-numaram" className="text-2xl font-bold">Telefonda ve bilgisayarda IP adresimi nasıl öğrenirim?</h2>
        <p><a href="#genel-ip" className="underline">Sayfanın başındaki IP numarası</a> bu siteye bağlanırken görünen genel IPv4 veya IPv6 adresinizdir. Adresi almak için “Kopyala”ya dokunun.</p>
        <p>Telefonunuzda Wi-Fi ile mobil veriyi karşılaştırmak için bu sekmeyi açık tutun. Wi-Fi’yi kapatıp mobil bağlantı kurulduğunda <a href="#ip-yenile" className="underline">IP adresimi yeniden kontrol et</a> düğmesine basın. Sonuç, önceki kontrole göre adresin değişip değişmediğini gösterir.</p>
        <dl className="divide-y divide-slate-200 dark:divide-slate-800">
          <div className="py-3"><dt className="font-bold">İş yerim uzaktan erişim için IP adresimi istedi.</dt>
            <dd>Erişim sağlayacağınız ağa bağlanın. İşiniz için VPN gerekiyorsa önce onu açın. Üstteki adresi yeniden kontrol edip kopyalayın. Bazı VPN’ler yalnızca şirket trafiğini yönlendirir, bu durumda iş yeriniz farklı bir adres görebilir.</dd></div>
          <div className="py-3"><dt className="font-bold">Evdeki yazıcıyı veya bilgisayarı bulmak istiyorum.</dt>
            <dd>Aynı ağdaki cihazın yerel IP adresini kullanın. Bilgisayarınızın ağ geçidi satırı yönlendiriciye aittir. <Link className="text-blue-700 dark:text-blue-300 underline" href="/ip-tespit-etme/">Telefon ve bilgisayarda yerel IP adresini bulun</Link>.</dd></div>
          <div className="py-3"><dt className="font-bold">Bir sitenin hangi IP adresine yönlendiğini merak ediyorum.</dt>
            <dd><a className="underline" href="#public-ip-query">Sorgu kutusuna</a> örneğin ipbulucu.org yazıp “Sorgula”ya basın. IPv4 ve IPv6 kayıtlarını karşılaştırarak her adresin ağını ayrı inceleyebilirsiniz.</dd></div>
        </dl>
        <h2 id="cihazimdaki-ip" className="scroll-mt-24 text-2xl font-bold">Cihazımdaki IP adresi neden farklı?</h2>
        <p>Telefonun Wi-Fi ayarlarında ev ağındaki adresi, burada ise internete çıkış adresini görebilirsiniz. Modemdeki WAN adresi de farklıysa operatör adres paylaşımı kullanıyor olabilir. <Link href="/cgnat-nedir-nasil-anlasilir/" className="underline">WAN ve genel IPv4 adresini karşılaştırın</Link>.</p>
        <h2 className="text-2xl font-bold">Giriş bildirimindeki IP adresi benim mi?</h2>
        <p>Bir giriş bildiriminde gördüğünüz adresi kontrol etmek için <a className="underline" href="#ip-match">kendi IP adresinizle karşılaştırın</a>. Bu işlem adresi sorgu servisine göndermez. Kaydın saatinde mobil verideyseniz ve şimdi Wi-Fi kullanıyorsanız iki adres farklı çıkabilir.</p>
        <p>Bir adresin hangi ağa ait olduğunu öğrenmek için <a href="/ip-sorgulama/" className="underline">IP sorgulama ve harita</a> aracında sağlayıcı ve ASN alanlarına bakın. Haritadaki şehir tahminidir. Aynı genel IPv4 adresini birden fazla cihaz kullanabilir.</p>
        <h3 className="text-xl font-semibold">VPN açınca IP adresim değişti mi?</h3>
        <p>Bu sekmeyi açık tutun. VPN’i açtıktan sonra “IP adresimi yeniden kontrol et” düğmesine basın. Önceki adresle karşılaştırmayı bu sekmede yaparız. Aynı adresi görmek bağlantının statik olduğunu kanıtlamaz.</p>
        <h3 className="text-xl font-semibold">Başka bir site neden farklı IP gösteriyor?</h3>
        <p>Önce adresin yanındaki IPv4 veya IPv6 etiketine bakın. İki bağlantı türünü de destekleyen bir ağda bir siteye IPv4, diğerine IPv6 ile ulaşabilirsiniz. Bu sayfada yalnızca bize ulaşan bağlantının sürümü gösterilir.</p>
      </section>}
      {!turkish && <section className="max-w-3xl space-y-4 leading-relaxed">
        <h2 id="private-ip" className="scroll-mt-24 text-2xl font-bold">Why does my device show a different IP address?</h2>
        <p>Your Wi-Fi settings can show the private address your router assigned to this device. The address at the top is the public IPv4 or IPv6 address that reached this site. A router or mobile carrier can share one public IPv4 address across several devices.</p>
        <h3 className="text-xl font-semibold">Does a sign-in alert show my IP?</h3>
        <p><a className="underline" href="#ip-match">Compare the sign-in address locally</a> without submitting it to the lookup service. Check which network you used at the time. A switch to mobile data or a VPN can change your public IP. A match alone cannot identify the device.</p>
        <h3 className="text-xl font-semibold">Did my VPN change my IP?</h3>
        <p>Connect to the VPN and select “Check my IP again” in this tab. A split tunnel may route only some connections through the VPN. For longer checks, <a className="underline" href="/en/ip-tracker/">monitor public IP changes</a> once a minute.</p>
        <h2 className="text-2xl font-bold">How do I find the IP address of a website?</h2>
        <p>Paste its URL above and choose “Look up”. For example, a link to the documentation on this site sends only the host <strong>ipbulucu.org</strong>. Select “Compare IPv4 and IPv6 records” to see A and AAAA answers. Choose an address to inspect its ISP, network number and approximate location. A CDN may show a nearby edge server instead of the original host.</p>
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

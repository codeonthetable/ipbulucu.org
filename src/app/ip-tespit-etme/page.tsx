import type { Metadata } from "next";
import Link from "next/link";
import { Smartphone, Router } from "lucide-react";
import DeviceRowsCheck from "@/components/DeviceRowsCheck";
import AddressKind from "@/components/AddressKind";
import DeviceGuideLookup from "@/components/DeviceGuideLookup";
import FaqAccordion from "@/components/FaqAccordion";
import AdPlaceholder from "@/components/AdPlaceholder";
import { generateBreadcrumbSchema } from "@/lib/schemas";

export const metadata: Metadata = {
  title: "Bilgisayarda ve Telefonda IP Adresi Nasıl Bulunur? | IP Bulucu",
  description:
    "Windows ipconfig çıktısında bilgisayarın IP adresini ağ geçidinden tarayıcınızda ayırın. Mac, iPhone ve Android için adım adım yerel IP bulma rehberi.",
  keywords: [
    "ip tespit etme",
    "ip bulma",
    "kendi ip adresimi bulma",
    "ip öğrenme",
    "telefondan ip bulma",
    "modem ip bulma",
    "ip adresi nasıl öğrenilir",
    "ip adresi sorgulama",
    "yerel ip genel ip farkı",
  ],
  alternates: {
    canonical: "https://ipbulucu.org/ip-tespit-etme/",
  },
  openGraph: {
    title: "Bilgisayarda ve Telefonda IP Adresi Nasıl Bulunur?",
    description:
      "Bilgisayarda ve telefonda yerel IP adresini bulun. Cihazın adresini modemden ayırın ve adres türünü tarayıcıda kontrol edin.",
    url: "https://ipbulucu.org/ip-tespit-etme/",
    siteName: "IPBulucu.org",
    locale: "tr_TR",
    type: "article",
  },
};

const FAQS = [
  {
    question: "IP tespit etme nedir ve ne işe yarar?",
    answer:
      "Bir web sitesi, kendisine ulaşan bağlantının kaynak IP adresini görebilir. Ev ağı, mobil operatör veya VPN üzerinden bağlanmanıza göre farklı bir adres görünebilir. Bu bilgi tek başına bir kişiyi, ev adresini ya da telefon santralini belirlemez.",
  },
  {
    question: "Genel (Public) IP ile Yerel (Local) IP arasındaki fark nedir?",
    answer:
      "Özel IPv4 adresi ev veya iş ağınızdaki cihazı o ağ içinde tanımlar. Genel IP, internette yönlendirilebilen adrestir. Evdeki birkaç cihaz aynı genel IPv4 üzerinden çıkabilir. IPv6 kullanan cihazın kendi genel adresi de olabilir.",
  },
  {
    question: "Telefonda IP adresi nereden bulunur?",
    answer:
      "iPhone'da: Ayarlar > Wi-Fi > Bağlı olduğunuz ağın yanındaki (i) simgesine dokunarak yerel IP'nizi görebilirsiniz. Android'de: Ayarlar > Ağ ve İnternet > Wi-Fi > Ağ Ayrıntıları adımlarını izleyebilirsiniz. Genel dış IP'nizi görmek içinse doğrudan sitemizi açmanız yeterlidir.",
  },
  {
    question: "Modem IP adresi nasıl bulunur?",
    answer:
      "Ev ağınıza bağlıyken ağ ayrıntılarındaki Yöneltici veya Varsayılan Ağ Geçidi alanını okuyun. Bu, cihazın o bağlantıda kullandığı yönlendiricinin adresidir. Modem panelindeki WAN adresi ise operatör tarafındaki bağlantıya aittir ve CGNAT kullanılan ağlarda internette görünen IPv4 adresinden farklı olabilir.",
  },
  {
    question: "IP adresim neden sürekli değişiyor?",
    answer:
      "Wi-Fi ile mobil veri arasında geçiş yapmak veya VPN açmak, sitelerin gördüğü çıkış adresini değiştirebilir. Dinamik bir adresi sağlayıcı yeniden atayabilir. Modemi yeniden başlattığınızda adresin mutlaka değişmesi gerekmez. Statik IP hizmetiniz olup olmadığını abonelik bilgilerinizden kontrol edebilirsiniz.",
  },
];

const BREADCRUMBS = [
  { name: "Anasayfa", url: "/" },
  { name: "IP Tespit Etme & Bulma", url: "/ip-tespit-etme/" },
];

export default function IpDetectionGuidePage() {
  const breadcrumbSchema = generateBreadcrumbSchema(BREADCRUMBS);

  return (
    <div className="space-y-12 max-w-4xl mx-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Windows ipconfig çıktısında bilgisayarın IP adresini bulma",
          url: "https://ipbulucu.org/ip-tespit-etme/#ipconfig",
          inLanguage: "tr",
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "All",
          description: "Türkçe ve İngilizce Windows bağlantı satırlarında cihazın IPv4 adresi ile ağ geçidini tarayıcıda ayırır.",
          offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" },
        }) }}
      />
      {/* Breadcrumb visual */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-400">
        <Link href="/" className="hover:text-emerald-500 transition-colors">
          Anasayfa
        </Link>
        <span>/</span>
        <span className="text-slate-200 font-semibold">IP Tespit Etme</span>
      </nav>

      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-3xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">
          Bilgisayarda ve telefonda IP adresi nasıl bulunur?
        </h1>
        <p className="text-base md:text-lg text-gray-600 dark:text-slate-300 leading-relaxed">
          Windows’ta Komut İstemi’ni açıp <code>ipconfig</code> yazın. Bağlı olduğunuz Wi-Fi veya Ethernet bölümünde
          <strong> IPv4 Adresi</strong> bilgisayarınızı, <strong>Varsayılan Ağ Geçidi</strong> ise yönlendiricinizi gösterir.
          Bir siteye hangi adresle bağlandığınızı görmek için <a href="/" className="text-blue-700 dark:text-blue-300 underline">genel IP adresinizi öğrenin</a>.
        </p>
        <nav aria-label="Cihaza göre adımlar" className="flex flex-wrap gap-2">
          {[["windows","Windows"],["ipconfig","Çıktıyı kontrol et"],["mac","Mac"],["iphone","iPhone"],["android","Android"],["modem","Modem"],["adres-turu","IP türünü kontrol et"]].map(([id,text]) =>
            <a key={id} href={"#"+id} className="rounded-lg border border-blue-300 px-3 py-2 text-sm font-semibold text-blue-800 dark:text-blue-200 hover:underline">{text}</a>
          )}
        </nav>
      </div>
      <section id="windows" className="scroll-mt-24 space-y-4">
        <h2 className="text-2xl font-bold">Windows’ta bilgisayarın IP adresini bulma</h2>
        <ol className="list-decimal pl-5 space-y-2">
          <li><kbd>Windows</kbd> + <kbd>R</kbd> tuşlarına basın, <code>cmd</code> yazın ve Enter’a basın.</li>
          <li><code>ipconfig</code> yazıp Enter’a basın. Birden fazla bağlantı varsa kullandığınız Wi-Fi veya Ethernet başlığını bulun. Bağlantısı kesilmiş satırları atlayın.</li>
          <li>Aşağıdaki örnekte bilgisayarın yerel adresi <strong>34</strong> ile biter. Yönlendiricinin adresi <strong>1</strong> ile biter. Sizin ağınızda iki değer de farklı olabilir.</li>
        </ol>
        <figure className="rounded-2xl bg-slate-950 text-slate-100 p-5 space-y-3">
          <figcaption className="text-sm text-slate-300">Örnek Wi-Fi bağlantısı · Temsili değerler</figcaption>
          <dl className="space-y-2">
            <div className="flex flex-wrap justify-between gap-2 font-bold text-emerald-300"><dt>IPv4 Adresi · Bilgisayar</dt><dd className="font-mono">192.168.1.34</dd></div>
            <div className="flex flex-wrap justify-between gap-2"><dt>Alt Ağ Maskesi</dt><dd className="font-mono">255.255.255.0</dd></div>
            <div className="flex flex-wrap justify-between gap-2"><dt>Varsayılan Ağ Geçidi · Yönlendirici</dt><dd className="font-mono">192.168.1.1</dd></div>
          </dl>
        </figure>
        <DeviceRowsCheck />
        <p>Komut kullanmadan da bulabilirsiniz. Ayarlar → Ağ ve internet bölümünde etkin Wi-Fi ağının özelliklerini veya Ethernet bağlantısını açın. IPv4 adresi satırına bakın.</p>
      </section>
      <section id="mac" className="scroll-mt-24 space-y-3">
        <h2 className="text-2xl font-bold">Mac’te IP adresi nerede yazar?</h2>
        <p>Sistem Ayarları → Ağ bölümünde etkin bağlantıyı seçin. Ayrıntılar → TCP/IP altında IPv4 adresini okuyun. Yöneltici satırı ağ geçidini gösterir. Wi-Fi ve kablo aynı anda bağlıysa her birinin adresi farklı olabilir.</p>
      </section>
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Telefonda Wi-Fi IP adresini bulma</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* iPhone / iOS */}
          <div id="iphone" className="scroll-mt-24 rounded-3xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-blue-500">
              <Smartphone className="w-6 h-6" />
              <h3 className="font-bold text-gray-900 dark:text-white text-base">iPhone (iOS)</h3>
            </div>
            <ol className="space-y-2 text-sm md:text-base text-gray-600 dark:text-slate-300 list-decimal list-inside">
              <li><b>Ayarlar</b> uygulamasını açın.</li>
              <li><b>Wi-Fi</b> seçeneğine dokunun.</li>
              <li>Bağlı olduğunuz ağın yanındaki <b>(i)</b> mavi bilgi simgesine dokunun.</li>
              <li><b>IPv4 Adresi</b> bölümünde “IP Adresi” satırını okuyun. “Yöneltici” ağ geçidini gösterir.</li>
            </ol>
          </div>

          {/* Android */}
          <div id="android" className="scroll-mt-24 rounded-3xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-emerald-500">
              <Smartphone className="w-6 h-6" />
              <h3 className="font-bold text-gray-900 dark:text-white text-base">Android Telefon</h3>
            </div>
            <ol className="space-y-2 text-sm md:text-base text-gray-600 dark:text-slate-300 list-decimal list-inside">
              <li><b>Ayarlar</b> menüsüne girin.</li>
              <li><b>Ağ ve İnternet</b> veya <b>Bağlantılar</b> seçin.</li>
              <li><b>Wi-Fi</b> simgesine dokunup bağlı ağa tıklayın.</li>
              <li><b>Gelişmiş</b> veya <b>Ağ Ayrıntıları</b> bölümünden IP adresinizi görüntüleyin.</li>
            </ol>
          </div>

        </div>
        <p>Mobil veri kullanıyorsanız Wi-Fi ayarlarında gördüğünüz kayıt o anki hücresel bağlantınızı göstermez. Wi-Fi’yi kapatıp <a className="underline" href="/">internette görünen IP adresinize</a> bakın.</p>
      </section>
      <AddressKind />
      <p>Bir genel IP adresinin sağlayıcısını veya yaklaşık konumunu arıyorsanız <a className="underline" href="/ip-sorgulama/">IP adresi sorgulama aracını açın</a>.</p>

      {/* Router / Modem Section */}
      <div id="modem" className="scroll-mt-24 rounded-3xl border border-slate-800 bg-slate-900 p-6 md:p-8 space-y-4">
        <div className="flex items-center gap-3">
          <Router className="w-6 h-6 text-cyan-400 shrink-0" />
          <h2 className="text-xl font-bold text-white">Modemin yerel adresi ve WAN adresi nerede yazar?</h2>
        </div>
        <p className="text-sm md:text-base text-slate-300 leading-relaxed">
          Ev Wi-Fi ağınıza bağlanın. Windows’ta <code>ipconfig</code> çıktısında <b>Varsayılan Ağ Geçidi</b>,
          iPhone veya Mac’te ağ ayrıntılarında <b>Yöneltici</b> alanını okuyun. Kendi ev ağınızdaki yönlendiricinin yerel yönetim arayüzü varsa bu adresi tarayıcınızda açabilirsiniz.
        </p>
        <p className="text-sm text-slate-300">
          Genel IPv4 adresinizi modemle karşılaştırırken paneldeki <b>İnternet / WAN IPv4</b> alanını kullanın.
          İki değer farklıysa önce VPN’i ve arada başka bir yönlendirici olup olmadığını kontrol edin.
          Operatörlerin ortak adres alanını kullanan bağlantılar için <Link href="/cgnat-nedir-nasil-anlasilir/" className="underline">CGNAT kontrol adımlarına</Link> bakabilirsiniz.
        </p>
        <p className="text-sm text-slate-300">
          Cihaz belgeleri: <a className="underline" href="https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig">Microsoft’un ipconfig kılavuzu</a>
          {" · "}<a className="underline" href="https://support.apple.com/tr-tr/guide/mac-help/mh14129/mac">Apple’ın TCP/IP ayarları kılavuzu</a>
        </p>
      </div>

      <DeviceGuideLookup />

      <noscript><a className="underline" href="/api/ip?format=text">Genel IP adresimi düz metin olarak göster</a></noscript>

      <AdPlaceholder slotId="detection-guide-top" format="leaderboard" />

      {/* Internal Crosslinks */}
      <div className="p-6 rounded-3xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-3">
        <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">İlgili rehberler</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <Link
            href="/ip-den-adres-bulma/"
            className="p-3 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 hover:border-emerald-500 transition-colors text-emerald-600 dark:text-emerald-400 font-medium"
          >
            → IP&#39;den Adres ve Konum Bulma Rehberi
          </Link>
          <Link
            href="/karsi-tarafin-ip-adresini-bulma/"
            className="p-3 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 hover:border-emerald-500 transition-colors text-emerald-600 dark:text-emerald-400 font-medium"
          >
            → Karşı Tarafın IP&#39;sini Bulma (Instagram & Discord)
          </Link>
          <Link
            href="/statik-ip-dinamik-ip-farklari/"
            className="p-3 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 hover:border-emerald-500 transition-colors text-emerald-600 dark:text-emerald-400 font-medium"
          >
            → Statik IP ve Dinamik IP Farkları
          </Link>
          <Link
            href="/cgnat-nedir-nasil-anlasilir/"
            className="p-3 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 hover:border-emerald-500 transition-colors text-emerald-600 dark:text-emerald-400 font-medium"
          >
            → CGNAT Testi: IP&#39;niz Ortak Havuzda mı?
          </Link>
        </div>
      </div>

      <FaqAccordion items={FAQS} />
    </div>
  );
}

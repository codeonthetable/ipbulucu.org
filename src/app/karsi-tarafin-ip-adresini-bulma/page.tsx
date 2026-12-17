import type { Metadata } from "next";
import Link from "next/link";
import {
  Users,
  ShieldCheck,
  AlertTriangle,
  MessageCircle,
  FileWarning,
  Eye,
  XCircle,
  ArrowRight,
} from "lucide-react";
import PublicIpLookup from "@/components/PublicIpLookup";
import FaqAccordion from "@/components/FaqAccordion";
import AdPlaceholder from "@/components/AdPlaceholder";
import { generateBreadcrumbSchema } from "@/lib/schemas";

const url = "https://ipbulucu.org/karsi-tarafin-ip-adresini-bulma/";
const title = "Mesaj Atan Kişinin IP Adresi Bulunabilir mi?";
const description = "Instagram, WhatsApp ve Discord mesajlarında hangi bilgiler görünür? Elinizdeki IP adresini sorgulayın ve tehdit aldığınızda neler yapabileceğinizi öğrenin.";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: url },
  openGraph: { title, description, url, siteName: "IPBulucu.org", locale: "tr_TR", type: "article" },
};

const FAQS = [
  {
    question: "Instagram kullanıcı adıyla IP sorgulayabilir miyim?",
    answer: "Kullanıcı adı bir hesap adıdır. Bu araç bir hesaba ait bağlantı kayıtlarına erişemez. Profil bağlantısını girerseniz sonuç Instagram’ın kullandığı sunuculardan birine aittir.",
  },
  {
    question: "IP adresimi bilen biri evimi bulabilir mi?",
    answer: "Genel IP sorgusu bir internet sağlayıcısını ve yaklaşık bir bölgeyi gösterebilir. Aynı adresi birden fazla abone kullanabilir. Haritadaki nokta kişinin evini göstermez. Açık bir tehdit aldıysanız mesajı saklayın ve yardım isteyin.",
  },
  {
    question: "WhatsApp aramalarında IP adresimi nasıl koruyabilirim?",
    answer: "WhatsApp’ın gizlilik ayarlarındaki aramalarda IP adresini koruma seçeneğini açabilirsiniz. Bu seçenek aramayı WhatsApp sunucuları üzerinden geçirerek IP adresinizi görüştüğünüz kişiden gizler.",
  },
  {
    question: "Bir bağlantıyı kontrol etmek için açmam gerekiyor mu?",
    answer: "Hayır. Bu araç bağlantıyı ziyaret etmeden yalnızca alan adını veya IP adresini sorgular. Kısaltılmış bir bağlantıda kısaltma hizmetinin bilgilerini görürsünüz. Bu sonuç bağlantının güvenli olduğunu göstermez.",
  },
];

const BREADCRUMBS = [
  { name: "Anasayfa", url: "/" },
  { name: "Karşı Tarafın IP Adresini Bulma", url: "/karsi-tarafin-ip-adresini-bulma/" },
];

export default function OpponentIpGuidePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
  const breadcrumbSchema = generateBreadcrumbSchema(BREADCRUMBS);

  return (
    <div className="space-y-12 max-w-4xl mx-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Breadcrumb visual */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-400">
        <Link href="/" className="hover:text-cyan-500 transition-colors">
          Anasayfa
        </Link>
        <span>/</span>
        <span className="text-slate-200 font-semibold">Karşı Tarafın IP&#39;sini Bulma</span>
      </nav>

      {/* Header */}
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 text-xs font-semibold">
          <Users className="w-3.5 h-3.5" />
          <span>Siber Güvenlik & Farkındalık Rehberi</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">
          Mesaj atan kişinin IP adresi bulunabilir mi?
        </h1>
        <p className="text-base md:text-lg text-gray-600 dark:text-slate-300 leading-relaxed">
          Instagram, WhatsApp veya Discord’da gelen bir mesajdan karşı tarafın IP adresini göremezsiniz.
          Profil bağlantısını sorgularsanız platformun sunucu bilgilerini alırsınız.
          Bir IP adresi de tek başına mesajı kimin gönderdiğini kanıtlamaz.
        </p>
        <p className="text-sm leading-relaxed">
          <a href="#tehdit" className="underline font-semibold">Tehdit aldıysanız atabileceğiniz adımlar</a>
          {" · "}<Link href="/ip-sorgulama/" className="underline font-semibold">IP adresi sorgulama ve ağ bilgileri</Link>
        </p>
      </div>

      <PublicIpLookup
        title="Elinizdeki IP adresini veya alan adını kontrol edin"
        placeholder="Genel IP adresi veya alan adı"
        buttonLabel="Sorgula"
        searchFirst
        acceptUrl
        manualOnly
      />

      {/* Key Myth Buster Banner */}
      <div className="rounded-3xl border-2 border-cyan-500/40 bg-white dark:bg-slate-900/90 p-6 md:p-8 shadow-xl relative overflow-hidden">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-500 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <span className="text-xs font-black text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">
              “IP adresini buldum” mesajı ne anlama gelir?
            </span>
            <p className="text-sm md:text-base text-gray-900 dark:text-white font-medium leading-relaxed">
              Birinin şehrinizi veya internet sağlayıcınızı söylemesi ev adresinizi bildiğini kanıtlamaz.
              <b> Tehdidin ciddiyetini IP sorgusuna göre değerlendirmeyin.</b> Paylaşılan bir konum, fotoğraf veya açık profil de kişisel bilgi içerebilir.
                        </p>
          </div>
        </div>
      </div>

      <AdPlaceholder slotId="opponent-guide-mid" format="leaderboard" />

      {/* Platform Platform Breakdown */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight flex items-center gap-2.5">
          <MessageCircle className="w-6 h-6 text-blue-500" />
          <span>Platformlara Göre IP Tespiti Mümkün mü?</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Instagram */}
          <div className="rounded-3xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-3">
            <div className="text-lg font-bold text-rose-500 flex items-center justify-between">
              <span>Instagram & DM</span>
              <XCircle className="w-5 h-5 text-rose-500" />
            </div>
            <p className="text-xs md:text-sm text-gray-600 dark:text-slate-300 leading-relaxed">
              Mesajı veya profili şikâyet etmek için uygulamanın bildirme seçeneğini kullanabilirsiniz. Şikâyet için IP adresi aramanız gerekmez.
            </p>
          </div>

          {/* Discord */}
          <div className="rounded-3xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-3">
            <div className="text-lg font-bold text-indigo-400 flex items-center justify-between">
              <span>Discord</span>
              <XCircle className="w-5 h-5 text-rose-500" />
            </div>
            <p className="text-xs md:text-sm text-gray-600 dark:text-slate-300 leading-relaxed">
              Bir kullanıcı adı ya da mesaj bağlantısı size gönderenin ağ adresini vermez. Mesaj menüsünden ihlali bildirebilir ve hesabı engelleyebilirsiniz.
            </p>
          </div>

          {/* WhatsApp */}
          <div className="rounded-3xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-3">
            <div className="text-lg font-bold text-emerald-500 flex items-center justify-between">
              <span>WhatsApp</span>
              <AlertTriangle className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-xs md:text-sm text-gray-600 dark:text-slate-300 leading-relaxed">
              Bire bir aramada cihazlar doğrudan bağlanabilir. <a className="underline" href="https://engineering.fb.com/2023/11/08/security/whatsapp-calls-enhancing-security/">WhatsApp’ın aramalarda IP koruması</a> görüşmeyi sunucular üzerinden yönlendirir.
            </p>
          </div>
        </div>
      </div>

      <section className="rounded-3xl bg-slate-900 text-slate-100 p-6 md:p-8 space-y-4">
        <h2 className="flex items-center gap-3 text-xl font-bold">
          <FileWarning className="w-6 h-6 text-amber-400 shrink-0" />
          Şüpheli bir bağlantı aldıysanız
        </h2>
        <p>
          Bir web sayfasını açtığınızda sunucu bağlantınızın genel IP adresini görebilir.
          Tanımadığınız birinden gelen bağlantıyı açmayın. Parola sıfırlama, giriş veya davet bağlantılarını paylaşmayın.
          Yalnızca alan adını kontrol etmek için yukarıdaki kutuyu kullanabilirsiniz.
        </p>
        <p>
          <b>Sonucu nasıl okursunuz?</b> Bir site birden çok sunucu veya içerik dağıtım ağı kullanabilir.
          <a className="underline" href="https://support.maxmind.com/knowledge-base/articles/maxmind-geolocation-accuracy">IP konum verisinin hassasiyeti</a> değişir.
          Sonuçtaki şehir, mesajı gönderen kişinin bulunduğu yeri doğrulamaz.
        </p>
        <Link href="/ip-den-adres-bulma/" className="inline-flex items-center gap-2 underline">
          IP konum sonucunu yorumlayın <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      <section id="tehdit" className="scroll-mt-24 rounded-3xl border border-slate-300 dark:border-slate-700 p-6 md:p-8 space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Eye className="w-5 h-5 text-indigo-500 shrink-0" />
          Tehdit veya şantaj mesajı aldıysanız
        </h2>
        <p>Türkiye’de acil tehlike varsa güvenli bir yere geçin ve <a className="underline font-bold" href="tel:112">112’yi arayın</a>. IP sorgusu için beklemeyin.</p>
        <ol className="list-decimal pl-5 space-y-2">
          <li>Güvenliyse mesajı, hesap adını, tarihi ve saati saklayın. Kişisel bilgileri herkese açık olarak paylaşmayın.</li>
          <li>Mesajı uygulama içinden bildirin. Gerekirse hesabı engelleyin.</li>
          <li>Polis veya jandarmaya başvururken elinizdeki kayıtları iletin. Bir IP adresinden yola çıkarak kimseyi suçlamayın.</li>
        </ol>
        <a className="underline" href="https://www.112.gov.tr/">112 Acil Çağrı Merkezi</a>
      </section>

      <FaqAccordion items={FAQS} />
    </div>
  );
}

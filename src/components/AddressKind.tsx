"use client";

import { useState } from "react";
import { addressKind } from "@/lib/address-kind";
import { usageEvent } from "@/lib/usage";

const results = {
  private: ["Özel IPv4 adresi", "Ev veya iş ağında kullanılabilir. Cihazı bulmak için bu değerin etkin bağlantıdaki IPv4 Adresi satırından geldiğini kontrol edin. Ağ geçidi de aynı aralıkta olabilir."],
  shared: ["Paylaşımlı IPv4 aralığı", "Modeminizin WAN satırında gördüyseniz CGNAT kullanılıyor olabilir. Tek başına bu değerle kesin karar verilemez."],
  uniqueLocal: ["Yerel IPv6 adresi", "Bu adres bir kurum veya ev ağı içinde kullanılabilir. İnternete bağlanırken cihazınız başka bir IPv6 adresi de kullanabilir."],
  linkLocal: ["Bağlantıya özel adres", "Yalnızca aynı ağ bağlantısında kullanılır. IPv4 için internet bağlantınız da yoksa modemden adres alıp alamadığınızı kontrol edin. IPv6 bağlantıya özel adresinin bulunması olağandır."],
  loopback: ["Cihazın kendi iç adresi", "Bu adres her cihazda o cihazın kendisini gösterir. Başka bir cihazdan bağlanmak için etkin Wi-Fi veya Ethernet bağlantısındaki adrese bakın."],
  mapped: ["IPv6 biçiminde gösterilen IPv4", "Bazı uygulamalar IPv4 adreslerini bu şekilde gösterir. Ağ ayarlarında aynı bağlantının IPv4 satırını kontrol edin."],
  unspecified: ["Belirtilmemiş adres", "Bu değer cihazı ağda tanımlamaz. Bağlı olduğunuz ağın ayrıntılarını yeniden açın."],
  multicast: ["Grup adresi", "Birden fazla alıcıya yayın için kullanılır. Cihazınızın kendi adresini etkin bağlantının özelliklerinde bulabilirsiniz."],
  example: ["Belge ve örnek adresi", "Bu aralık teknik anlatımlarda örnek vermek için ayrılmıştır. Cihazınızdaki gerçek bağlantı değerini kontrol edin."],
  other: ["Tanımlı yerel aralıkların dışında", "Bu araç adresin kime ait olduğunu veya internetten erişilebilirliğini belirleyemez. Kendi bağlantınız için genel IP sonucunu kontrol edin."],
  invalid: ["Tek bir IP adresi girin", "Satır başlığını, portu veya ağ maskesini kaldırın. Yalnızca IPv4 veya IPv6 değerini yazın."]
} as const;

export default function AddressKind() {
  const [value, setValue] = useState("");
  const [kind, setKind] = useState<ReturnType<typeof addressKind> | null>(null);
  return <section id="adres-turu" aria-labelledby="adres-baslik" className="scroll-mt-24 space-y-4 rounded-2xl border border-blue-200 bg-blue-50 p-5 dark:border-blue-900 dark:bg-slate-900">
    <h2 id="adres-baslik" className="text-2xl font-bold">Bulduğum IP adresi yerel mi?</h2>
    <p id="adres-notu">Ağ ayarlarından yalnızca IP değerini girin. Kontrol bu tarayıcıda yapılır. Yazdığınız adres sunucuya gönderilmez.</p>
    <form onSubmit={event => {
      event.preventDefault();
      const result = addressKind(value);
      setKind(result);
      usageEvent("address_check", {language:"tr", outcome:result === "invalid" ? "invalid" : result === "other" ? "unclassified" : "classified"});
    }} className="space-y-2">
      <label htmlFor="yerel-ip" className="block font-semibold">IPv4 veya IPv6 adresi</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input id="yerel-ip" autoComplete="off" autoCapitalize="none" spellCheck={false} required
          aria-describedby="adres-notu adres-sonuc" aria-invalid={kind === "invalid"}
          className="min-w-0 flex-1 rounded-xl border border-slate-400 bg-white p-3 font-mono text-slate-900 dark:bg-slate-950 dark:text-white"
          value={value} onChange={event => {setValue(event.target.value); setKind(null);}} />
        <button className="rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800">Adres türünü kontrol et</button>
      </div>
    </form>
    <div id="adres-sonuc" role="status" aria-live="polite" data-nosnippet="">
      {kind && <div className="rounded-xl bg-white p-4 dark:bg-slate-950">
        <strong>{results[kind][0]}</strong><p>{results[kind][1]}</p>
        {kind === "shared" && <a className="underline" href="/cgnat-nedir-nasil-anlasilir/">Modem ile genel adresi karşılaştır</a>}
        {kind === "other" && <a className="underline" href="/">Genel IP adresimi göster</a>}
        <button type="button" onClick={() => {setValue(""); setKind(null);}} className="mt-2 block underline">Temizle</button>
      </div>}
    </div>
    <p className="text-sm">Özel IPv4 aralıkları 10.0.0.0/8, 172.16.0.0/12 ve 192.168.0.0/16’dır. Modem ve cihaz adresini ayırmak için satır adına da bakın. <a className="underline" href="https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml">IANA adres tablosu</a></p>
  </section>;
}

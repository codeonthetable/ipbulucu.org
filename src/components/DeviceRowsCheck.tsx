"use client";

import { useRef, useState } from "react";
import { readDeviceRows, type DeviceRows } from "@/lib/ipconfig";
import { usageEvent } from "@/lib/usage";

const hints = {
  multiple: "Birden fazla bağlantı veya ayrı bloklar var. Yalnızca etkin bağlantının IPv4 Adresi satırını kopyalayın.",
  missing: "Geçerli bir IPv4 Adresi satırı bulunamadı. Satırı başlığıyla birlikte kopyalayın.",
  gateway_only: "Bu, yönlendiricinin adresi. Bilgisayar için aynı bağlantının IPv4 Adresi satırını kopyalayın.",
  too_long: "Metin çok uzun. Yalnızca etkin bağlantının IPv4 Adresi satırını kopyalayın.",
};

export default function DeviceRowsCheck() {
  const input = useRef<HTMLTextAreaElement>(null);
  const [result, setResult] = useState<DeviceRows | null>(null);
  function check() {
    if (!input.current) return;
    const rows = readDeviceRows(input.current.value);
    input.current.value = "";
    setResult(rows);
    usageEvent("ipconfig_result", {language:"tr", outcome:rows.kind});
  }
  return <section id="ipconfig" className="scroll-mt-24 space-y-3 rounded-2xl border border-blue-300 bg-blue-50 p-5 text-slate-900 dark:border-blue-900 dark:bg-slate-900 dark:text-slate-100">
    <h3 className="text-xl font-bold">ipconfig çıktısında bilgisayarımın IP’si hangisi?</h3>
    <p id="ipconfig-help">Etkin Wi-Fi veya Ethernet bağlantısının <strong>IPv4 Adresi</strong> satırını başlığıyla yapıştırın. İsterseniz aynı bölümdeki <strong>Varsayılan Ağ Geçidi</strong> satırını da ekleyin. İngilizce çıktı da çalışır.</p>
    <label htmlFor="device-lines" className="block font-semibold">Windows bağlantı satırları</label>
    <textarea ref={input} id="device-lines" rows={3} autoComplete="off" spellCheck={false} autoCapitalize="off"
      aria-describedby="ipconfig-help ipconfig-note" onChange={() => setResult(null)}
      className="block w-full rounded-xl border border-slate-400 bg-white p-3 font-mono text-sm dark:bg-slate-950" />
    <p id="ipconfig-note" className="text-sm">Metin bu sekmede işlenir ve kontrol edilince giriş alanından silinir. Metin ve bulunan adresler sunucuya gönderilmez.</p>
    <div className="flex flex-wrap gap-4">
      <button type="button" className="rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white hover:bg-blue-800" onClick={check}>Bilgisayarın IP adresini bul</button>
      <button type="button" className="underline" onClick={() => {
        if (input.current) {input.current.value = ""; input.current.focus();}
        setResult(null);
      }}>Temizle</button>
    </div>
    <div role="status" data-nosnippet="">
      {result && (result.kind === "identified" ? <div className="space-y-2 rounded-xl bg-white p-4 dark:bg-slate-950">
        <p>Bilgisayarın IPv4 adresi <strong className="block font-mono text-lg text-emerald-800 dark:text-emerald-300">{result.device}</strong></p>
        {result.gateway && <p>Yönlendiricinin IPv4 adresi <strong className="block font-mono">{result.gateway}</strong></p>}
        {result.device.startsWith("169.254.") && <p>Bu adres yalnızca yerel bağlantıda geçerlidir. İnternet çalışmıyorsa ağdan otomatik adres alıp alamadığınızı kontrol edin.</p>}
      </div> : <p>{hints[result.kind]}</p>)}
    </div>
  </section>;
}

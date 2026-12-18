"use client";
import { useState } from "react";
import { calculateIpFormats } from "@/lib/ip-formats";

export function matchAddress(reference: string, input: string) {
  const current = calculateIpFormats(reference);
  const target = calculateIpFormats(input.trim());
  if (!target) return "invalid";
  if (!current) return "missing";
  if (current.version !== target.version) return "family";
  return current.hex === target.hex ? "same" : "different";
}

export default function AddressMatch({ address, en = false }: { address: string; en?: boolean }) {
  const [candidate, setCandidate] = useState("");
  const messages = en ? {
    missing: "No public address available yet. Check your connection again.",
    invalid: "Enter one IPv4 or IPv6 address without a port or URL.",
    family: "One address is IPv4 and the other is IPv6. Both may belong to the same connection.",
    same: "Matches the last public address shown here. Other devices may share it.",
    different: "Different from the last address shown here. A network switch, VPN or address renewal can explain a difference."
  } : {
    missing: "Genel adres henüz alınamadı. Bağlantınızı tekrar kontrol edin.",
    invalid: "Port veya bağlantı eklemeden tek bir IPv4 ya da IPv6 adresi girin.",
    family: "Biri IPv4, diğeri IPv6. Aynı bağlantıda iki adres de kullanılabilir.",
    same: "Burada görünen son genel IP ile aynı. Başka cihazlar da bu adresi kullanabilir.",
    different: "Burada görünen son genel IP ile farklı. Ağ değişikliği, VPN veya adresin yenilenmesi buna yol açabilir."
  };
  return <details id="ip-match" className="scroll-mt-24 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
    <summary className="cursor-pointer font-semibold">{en ? "Does a sign-in IP match my public IP?" : "Giriş kaydındaki IP adresi benim mi?"}</summary>
    <div className="mt-3 max-w-2xl space-y-3 text-sm leading-relaxed" data-nosnippet="">
      <p>{en ? "Paste the address from your account activity. This comparison runs in your browser. It cannot tell who signed in." : "Hesap hareketlerindeki IP’yi buraya yapıştırın. Karşılaştırma tarayıcınızda yapılır. Sonuç, giriş yapan kişinin kimliğini kanıtlamaz."}</p>
      <label className="block font-semibold" htmlFor="ip-match-value">{en ? "IP address to compare locally" : "Bu cihazda karşılaştırılacak IP"}</label>
      <input id="ip-match-value" type="text" spellCheck={false} autoComplete="off" autoCapitalize="none" maxLength={50} value={candidate}
        onChange={e => setCandidate(e.target.value)} aria-describedby="match-result"
        className="w-full rounded-lg border border-slate-400 bg-transparent p-3 font-mono text-base" />
      <p id="match-result" role="status">{candidate.trim() && messages[matchAddress(address, candidate)]}</p>
      <button className="underline" type="button" onClick={() => setCandidate("")}>{en ? "Clear" : "Temizle"}</button>
    </div>
  </details>;
}

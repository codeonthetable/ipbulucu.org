"use client";
import { useEffect, useRef, useState } from "react";
import { calculateIpFormats } from "@/lib/ip-formats";
import { addressKind } from "@/lib/address-kind";
import { toolFetch } from "@/lib/usage";

type RecordSet = { A: string[]; AAAA: string[] };
export function readAddresses(data: unknown): RecordSet | null {
  const answer = data as {success?: boolean; records?: RecordSet} | null;
  if (!answer?.success || !answer.records) return null;
  const result: RecordSet = { A: [], AAAA: [] };
  for (const type of ["A", "AAAA"] as const) {
    const records = answer.records[type];
    if (!Array.isArray(records)) return null;
    const seen = new Set<string>();
    for (const ip of records) {
      if (typeof ip !== "string" || ip.length > 45) return null;
      const parts = calculateIpFormats(ip);
      if (!parts || parts.version !== (type === "A" ? "IPv4" : "IPv6")) return null;
      if (!seen.has(parts.hex)) result[type].push(ip);
      seen.add(parts.hex);
    }
  }
  return result;
}

export default function DomainAddresses({host, current, busy, select, en = false}: {
  en?: boolean;
  host: string; current?: string; busy: boolean; select: (ip:string) => void;
}) {
  const [items, setItems] = useState<RecordSet | null>(null);
  const [state, setState] = useState<"idle"|"loading"|"ready"|"error">("idle");
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  async function load() {
    controller.current?.abort();
    const task = new AbortController();
    controller.current = task;
    setState("loading");
    try {
      const response = await toolFetch("/api/dns?host=" + encodeURIComponent(host),
        {cache:"no-store",signal:task.signal},"user");
      const records = response.ok ? readAddresses(await response.json()) : null;
      if (!records) throw new Error("missing_records");
      if (!task.signal.aborted) { setItems(records); setState("ready"); }
    } catch {
      if (!task.signal.aborted) setState("error");
    }
  }
  return <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700" data-nosnippet="">
    <p className="break-all font-semibold">{host}</p>
    {state !== "ready" && <button type="button" onClick={load} disabled={state === "loading" || busy}
      className="text-left font-semibold text-blue-700 underline underline-offset-4 dark:text-blue-300 disabled:opacity-60">
      {state === "loading" ? (en ? "Checking DNS…" : "DNS kayıtları alınıyor…") : state === "error" ? (en ? "Retry DNS check" : "DNS kayıtlarını yeniden dene") : (en ? "Compare IPv4 and IPv6 records" : "IPv4 ve IPv6 kayıtlarını karşılaştır")}
    </button>}
    {state === "error" && <p role="alert">{en ? "DNS check failed. The domain may still have records." : "DNS yanıtı alınamadı. Bu, alan adının kaydı olmadığı anlamına gelmez."}</p>}
    {state === "ready" && items && <>
      <p className="text-sm">{en ? "Select an address from this Google Public DNS response to check its location and provider. Results can vary by network." : "Google Public DNS yanıtı aşağıda. Sorgu sonucunu değiştirmek için bir adres seçin. Farklı ağlar farklı yanıtlar alabilir."}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {(["A","AAAA"] as const).map(type => <div key={type} className="min-w-0 space-y-2">
          <h3 className="font-semibold">{type === "A" ? "IPv4 (A)" : "IPv6 (AAAA)"}</h3>
          {items[type].length === 0 && <p>{en ? "No records in this response." : "Bu yanıtta kayıt yok."}</p>}
          {items[type].map(ip => {
            const selected = current && calculateIpFormats(current)?.hex === calculateIpFormats(ip)?.hex;
            const special = addressKind(ip) !== "other";
            return <button key={ip} type="button" disabled={!!selected || busy || special}
              onClick={() => select(ip)}
              className="block w-full break-all rounded-lg bg-blue-50 p-2 text-left font-mono text-blue-800 hover:underline disabled:bg-slate-100 disabled:text-slate-700 disabled:no-underline dark:bg-blue-950 dark:text-blue-200 dark:disabled:bg-slate-800 dark:disabled:text-white">
              {ip}{selected ? " ✓" : special ? (en ? " · Special use" : " · Özel aralık") : ""}
            </button>;
          })}
        </div>)}
      </div>
    </>}
  </div>;
}

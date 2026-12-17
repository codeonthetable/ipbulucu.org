"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {calculateIpFormats} from "@/lib/ip-formats";
import {lookupTarget} from "@/lib/lookup-target";
import {Search,Copy,Check,Globe} from "lucide-react";
import {toolFetch,usageEvent} from "@/lib/usage";
import IpMap from "./IpMap";
import IpFormatConverter from "./IpFormatConverter";
import LookupNextSteps from "./LookupNextSteps";
type IpResult = {success?:boolean;ip:string;version?:string;geoStatus?:string;country?:string|null;city?:string|null;region?:string|null;isp?:string|null;org?:string|null;asn?:string|null;timezone?:string|null;source?:string|null;latitude?:number|null;longitude?:number|null;error?:string};
function AddressLine({address, label, lang}: {address: string; label: string; lang: "tr" | "en"}) {
 const [copyState, setCopyState] = useState<"ready" | "copied" | "failed">("ready");
 async function copy() {
  try {
   await navigator.clipboard.writeText(address);
   setCopyState("copied");
   usageEvent("ip_copy", {language: lang});
  } catch {
   setCopyState("failed");
  }
 }
 return <>
  <p className="mb-2 font-semibold">{label}</p>
  <div className="flex flex-wrap items-center gap-3">
   <strong className="select-all text-2xl md:text-3xl font-mono break-all">{address}</strong>
   <span className="text-sm text-slate-500">{address.includes(":") ? "IPv6" : "IPv4"}</span>
   <button type="button" aria-label={lang === "en" ? "Copy IP" : "IP adresini kopyala"} onClick={copy} className="p-2 rounded-lg border">{copyState === "copied" ? <Check size={18}/> : <Copy size={18}/>}</button>
  </div>
  {copyState === "failed" && <p role="alert">{lang === "en" ? "Select the address to copy it manually." : "Kopyalamak için adresi seçin."}</p>}
 </>;
}

export default function PublicIpLookup({lang="tr",title,placeholder,buttonLabel,showDetails=false,searchFirst=false,acceptUrl=false,manualOnly=false,primaryHeading=false,children}:{lang?:"tr"|"en";title?:string;placeholder?:string;buttonLabel?:string;showDetails?:boolean;searchFirst?:boolean;acceptUrl?:boolean;manualOnly?:boolean;primaryHeading?:boolean;children?:React.ReactNode}) {
 const en=lang==="en";
 const Heading = primaryHeading ? "h1" : "h2";
 const [ownResult,setOwnResult]=useState(false);
 const [query,setQuery]=useState(""); const [result,setResult]=useState<IpResult|null>(null);
 const [busy,setBusy]=useState(!searchFirst && !manualOnly); const [error,setError]=useState("");
 const [invalidTarget, setInvalidTarget] = useState(false);
 const queryInput = useRef<HTMLInputElement>(null);
 const initialElement = useRef<HTMLElement>(null);
 const [connectionAddress, setConnectionAddress] = useState("");
 const [comparison, setComparison] = useState("");
 const searchDisclosure = useRef<HTMLDetailsElement>(null);
 const request=useRef<AbortController|null>(null);
 async function lookup(value="",interaction:"auto"|"user"="user") {
  if (acceptUrl && value) {
   const target = lookupTarget(value);
   if (!target) {
    setBusy(false);
    setError("");
    setInvalidTarget(true);
    if (interaction === "user") queryInput.current?.focus();
    return;
   }
   value = target;
   setQuery(target);
  }
  setInvalidTarget(false);
  const checkingConnection = primaryHeading && !value.trim();
  if (checkingConnection) setComparison("");
  request.current?.abort(); const controller=new AbortController(); request.current=controller;
  setBusy(true);setError("");setResult(null);
  try {
   const params=new URLSearchParams({format:"json"}); if(value.trim()) params.set("ip",value.trim());
   const response=await toolFetch(`/api/ip?${params}`,{signal:controller.signal,cache:"no-store"},interaction);
   const data:IpResult=await response.json();
   if(!response.ok || data.success===false || !data.ip) throw new Error("lookup_failed");
   if (controller.signal.aborted) return;
   if (checkingConnection) {
    const current = calculateIpFormats(data.ip);
    if (!current) throw new Error("invalid_address");
    const previous = calculateIpFormats(connectionAddress);
    if (interaction === "user" && previous) {
     const unchanged = current.version === previous.version && current.hex === previous.hex;
     setComparison(unchanged ? "Son kontrolden beri genel IP adresiniz aynı." : "Son kontrolden beri genel IP adresiniz değişti.");
    }
    setConnectionAddress(data.ip);
   }
   setOwnResult(!value.trim());setResult(data);
  } catch {
   if (controller.signal.aborted) return;
   if (checkingConnection && interaction === "user" && connectionAddress) {
    setComparison("Güncel kontrol tamamlanamadı. Yukarıdaki adres son başarılı kontrole ait.");
   } else {
    setError(en ? "Lookup failed. Check the address and try again." : "Sorgu tamamlanamadı. Tekrar deneyin.");
   }
  }
  finally{if(!controller.signal.aborted)setBusy(false);}
 }
 useEffect(()=>{
  const renderedAddress = initialElement.current?.textContent || "";
  if (calculateIpFormats(renderedAddress)) setConnectionAddress(renderedAddress);
  if (manualOnly) return () => request.current?.abort();
  const initial = new URLSearchParams(window.location.search).get("ip") || "";
  setQuery(initial);
  if (initial && searchDisclosure.current) searchDisclosure.current.open = true;
  if (initial || !searchFirst) void lookup(initial, "auto");
  return () => request.current?.abort();
 }, [searchFirst, manualOnly]);
 const unknown=en?"Unavailable":"Bilinmiyor";
 const cells=result?[[en?"Approximate location":"Yaklaşık konum",[result.city,result.region,result.country].filter(Boolean).join(", ")],[en?"Internet service provider":"İnternet servis sağlayıcısı",result.isp],["ASN",result.asn],[en?"Organisation":"Kuruluş",result.org],[en?"Time zone":"Saat dilimi",result.timezone],[en?"Data source":"Veri kaynağı",result.source]]:[];
 const addressSummary = result && <AddressLine key={result.ip} address={result.ip} lang={lang}
  label={ownResult ? (en ? "Your public IP address" : "Bağlantınızın genel IP adresi") : (en ? "IP lookup result" : "Sorgulanan IP adresi")} />;
 const requiresTarget = searchFirst || primaryHeading;
 const searchForm = (
  <>
  {acceptUrl && <div className="space-y-1">
   <label htmlFor="public-ip-query" className="block font-semibold">IP adresi, alan adı veya bağlantı</label>
   <p id="lookup-hint" className="text-sm text-slate-600 dark:text-slate-300">Bağlantı yapıştırırsanız yalnızca alan adı veya IP sorgulanır. Sayfa yolu ve bağlantı parametreleri gönderilmez.</p>
  </div>}
  <form onSubmit={event => {
   event.preventDefault();
   if (!requiresTarget || query.trim()) void lookup(query);
  }} className="flex flex-col sm:flex-row gap-3">
   {!acceptUrl && <label className="sr-only" htmlFor="public-ip-query">{en ? "IP address or domain" : "IP adresi veya alan adı"}</label>}
   <input id="public-ip-query" ref={queryInput} required={requiresTarget} value={query}
    onChange={event => {setInvalidTarget(false); setQuery(event.target.value);}}
    aria-invalid={invalidTarget || undefined}
    aria-describedby={invalidTarget ? "lookup-error lookup-hint" : acceptUrl ? "lookup-hint" : undefined} maxLength={acceptUrl ? 8192 : 253} spellCheck={false} autoComplete="off" placeholder={placeholder || (en ? "IP or domain, e.g. 1.1.1.1" : "IP veya alan adı, ör. 1.1.1.1")}
    className="flex-1 min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent p-3" />
   <button disabled={busy || (requiresTarget && !query.trim())}
    className="rounded-xl bg-blue-600 text-white px-5 py-3 disabled:opacity-50 flex items-center justify-center gap-2">
    <Search size={18}/>{busy ? (en ? "Looking up…" : "Sorgulanıyor…") : buttonLabel || (en ? "Look up" : "Sorgula")}
   </button>
   {!primaryHeading && <button type="button" disabled={busy} onClick={() => {setQuery(""); void lookup();}}
    className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-3">{en ? "My IP" : "IP adresim"}</button>}
  </form>
  {invalidTarget && <p id="lookup-error" role="alert" className="text-red-700 dark:text-red-300">
   Adresi kontrol edin. IP adresi, alan adı veya kullanıcı bilgisi içermeyen bir HTTP(S) bağlantısı girin.
  </p>}
  </>
 );
 return <><section className="rounded-3xl border border-blue-200 dark:border-blue-900 bg-white dark:bg-slate-900 p-6 md:p-8 shadow-sm space-y-6">
  <div><div className="flex items-center gap-2 text-blue-600 text-sm font-semibold mb-3"><Globe size={18}/> IPBulucu.org</div><Heading className="text-2xl md:text-3xl font-bold">{title||(en?"What is my IP address?":"IP adresim nedir?")}</Heading><p className="text-sm text-slate-500 mt-3">{primaryHeading ? "Bu siteye bağlanırken görünen genel IP adresiniz aşağıda. VPN kullanıyorsanız burada VPN çıkışının adresini görebilirsiniz." : acceptUrl ? "Kendi bağlantınızı kontrol etmek için IP adresim düğmesini kullanın." : searchFirst ? "Bir genel IP adresi veya alan adı girin. Kendi bağlantınızı sorgulamak için IP adresim düğmesini kullanın." : en?"Find your public IPv4/IPv6 address or look up an IP or domain. Location is approximate.":"Genel IPv4/IPv6 adresinizi görün veya bir IP / alan adı sorgulayın. Konum bilgisi yaklaşık bir tahmindir."}</p></div>
  {primaryHeading && <noscript><a className="text-blue-600 underline" href="/api/ip?format=text">Genel IP adresimi düz metin olarak göster</a></noscript>}
  {primaryHeading && <div hidden={!connectionAddress && !busy && !!result} aria-live="polite" data-nosnippet="">
    {connectionAddress ? <AddressLine key={connectionAddress} address={connectionAddress} lang={lang} label="Bağlantınızın genel IP adresi" /> : <>
      <strong className="block select-all break-all font-mono text-2xl md:text-3xl" ref={initialElement} suppressHydrationWarning data-ipb-initial="">…</strong>
      {busy && <span className="text-sm text-slate-500">Bağlantı bilgileri yükleniyor…</span>}
    </>}
  </div>}
  {primaryHeading && <div className="space-y-2">
   <button type="button" disabled={busy} onClick={()=>{setQuery("");void lookup();}} className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 disabled:opacity-50">IP adresimi yeniden kontrol et</button>
   <p><a href="#cihazimdaki-ip" className="text-sm text-blue-700 underline dark:text-blue-300">Cihazımdaki IP adresi neden farklı?</a></p>
   {comparison && <p role="status" className="text-sm">{comparison}</p>}
  </div>}
  {primaryHeading ? <div className="space-y-3">
   <a href="/ip-sorgulama/" className="inline-block text-blue-700 underline dark:text-blue-300 font-semibold"
     onClick={() => usageEvent("tool_open", {tool_name:"ip",language:lang,entry_point:"home_lookup"})}>
     IP adresi sorgulama aracını aç
   </a>
   <details ref={searchDisclosure} className="space-y-3">
   <summary className="cursor-pointer font-semibold text-blue-700 dark:text-blue-300">Bu sayfada hızlı sorgula</summary>
   {searchForm}
  </details></div> : searchForm}
  <div aria-live="polite" aria-busy={busy} className="min-h-20">{error&&<p role="alert" className="text-red-600">{error}</p>}{result&&<>{(!primaryHeading || !ownResult) && addressSummary}{result.geoStatus==="unavailable"&&<p className="text-amber-700 dark:text-amber-300 text-sm mt-3">{en?"IP detected. The location provider is unavailable; no substitute location is shown.":"IP tespit edildi. Konum sağlayıcısına ulaşılamıyor; yerine örnek konum gösterilmiyor."}</p>}<dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">{cells.map(([label,value])=><div key={label} className="rounded-xl bg-slate-50 dark:bg-slate-950 p-4"><dt className="text-xs text-slate-500 mb-2">{label}</dt><dd className="font-semibold break-words">{value||unknown}</dd></div>)}</dl></>}</div>
  <p className="text-sm text-slate-500">{en?"An IP lookup cannot establish a person's identity, street address, connection speed, VPN safety or CGNAT status.":"IP sorgusu bir kişinin kimliğini, ev adresini, hat hızını, VPN güvenliğini veya CGNAT durumunu kesin olarak belirleyemez."}</p><Link href={en?"/en/tools/":"/araclar/"} className="inline-block text-blue-600 font-semibold">{en?"DNS, Whois, SSL and network tools →":"DNS, Whois, SSL ve ağ araçları →"}</Link>
 </section>{searchFirst && result && <IpMap key={result.ip} lat={result.geoStatus==="available"?result.latitude:null} lng={result.geoStatus==="available"?result.longitude:null} city={result.city} country={result.country} source={result.source} lang={lang}/>}
 {children}{showDetails && <LookupNextSteps lang={lang} />}{showDetails && result && <><IpMap key={result.ip} lat={result.geoStatus==="available"?result.latitude:null} lng={result.geoStatus==="available"?result.longitude:null} city={result.city} country={result.country} source={result.source} lang={lang}/><IpFormatConverter key={result.ip+"-formats"} ip={result.ip} lang={lang}/></>}</>;
}

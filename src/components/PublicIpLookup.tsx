"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {calculateIpFormats} from "@/lib/ip-formats";
import {labelledAddress, lookupTarget} from "@/lib/lookup-target";
import {Search,Copy,Check,Globe} from "lucide-react";
import {toolFetch,usageEvent} from "@/lib/usage";
import {addressKind} from "@/lib/address-kind";
import AddressMatch from "./AddressMatch";
import DomainAddresses from "./DomainAddresses";
import IpMap from "./IpMap";
import IpFormatConverter from "./IpFormatConverter";
import LookupNextSteps from "./LookupNextSteps";
type IpResult = {checkedAt?:string;success?:boolean;ip:string;version?:string;geoStatus?:string;country?:string|null;city?:string|null;region?:string|null;isp?:string|null;org?:string|null;asn?:string|null;timezone?:string|null;source?:string|null;latitude?:number|null;longitude?:number|null;error?:string};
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
  <div className="flex flex-wrap items-center gap-3" data-nosnippet="">
   <strong className="min-w-0 select-all text-2xl md:text-3xl font-mono break-all">{address}</strong>
   <span className="text-sm text-slate-500">{address.includes(":") ? "IPv6" : "IPv4"}</span>
   <button type="button" aria-label={lang === "en" ? "Copy IP" : "IP adresini kopyala"} onClick={copy} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold">{copyState === "copied" ? <Check size={18}/> : <Copy size={18}/>}<span aria-live="polite">{copyState === "copied" ? (lang === "en" ? "Copied" : "Kopyalandı") : (lang === "en" ? "Copy" : "Kopyala")}</span></button>
  </div>
  {copyState === "failed" && <p role="alert">{lang === "en" ? "Select the address to copy it manually." : "Kopyalamak için adresi seçin."}</p>}
 </>;
}

export default function PublicIpLookup({lang="tr",title,placeholder,buttonLabel,showDetails=false,searchFirst=false,acceptUrl=false,manualOnly=false,primaryHeading=false,domainLookup=false,children}:{lang?:"tr"|"en";title?:string;placeholder?:string;buttonLabel?:string;showDetails?:boolean;searchFirst?:boolean;acceptUrl?:boolean;manualOnly?:boolean;primaryHeading?:boolean;domainLookup?:boolean;children?:React.ReactNode}) {
 const en=lang==="en";
 const Heading = primaryHeading ? "h1" : "h2";
 const trHome = primaryHeading && !en;
 const [pendingTarget, setPendingTarget] = useState("");
 const checkingSelf = primaryHeading && !pendingTarget;
 const [ownResult,setOwnResult]=useState(false);
 const [query,setQuery]=useState(""); const [result,setResult]=useState<IpResult|null>(null);
 const [busy,setBusy]=useState(!searchFirst && !manualOnly); const [error,setError]=useState("");
 const [invalidTarget, setInvalidTarget] = useState(false);
 const queryInput = useRef<HTMLInputElement>(null);
 const initialElement = useRef<HTMLElement>(null);
 const [connectionAddress, setConnectionAddress] = useState("");
 const [comparison, setComparison] = useState("");

 const compactSearch = domainLookup && searchFirst && acceptUrl && !en;
 const canCorrect = compactSearch || (primaryHeading && acceptUrl);
 const suggestion = canCorrect && invalidTarget ? labelledAddress(query) : null;
 const [domain, setDomain] = useState("");
 const [localHint, setLocalHint] = useState("");
 const request=useRef<AbortController|null>(null);
 async function lookup(value="",interaction:"auto"|"user"="user",fromRecords=false) {
  request.current?.abort();
  setComparison("");
  setLocalHint("");
  if (!fromRecords) setDomain("");
  if (acceptUrl && value) {
   const target = lookupTarget(value);
   if (!target) {
    setResult(null);
    setBusy(false);
    setError("");
    setInvalidTarget(true);
    if (interaction === "user") {
     if (canCorrect) usageEvent("lookup_rejected", {tool_name:"ip", language:lang, interaction:"user", outcome:"invalid_input"});
     queryInput.current?.focus();
    }
    return;
   }
   value = target;
   setQuery(target);
   if (primaryHeading || compactSearch) {
    const kind=addressKind(target);
    if (kind === "invalid" && !calculateIpFormats(target)) {
     setDomain(target);
    } else if (kind !== "other" && kind !== "invalid") {
     setResult(null);setBusy(false);setError("");setInvalidTarget(false);
     setLocalHint(kind === "private" || kind === "uniqueLocal"
      ? (en ? "This address is local to a network. It cannot identify an ISP or city." : "Bu adres yerel ağda kullanılır. İnternet sağlayıcısı veya şehir bu adresten bulunamaz.")
      : kind === "shared" ? (en ? "This address belongs to shared carrier space. Compare the router WAN address with the public address above." : "Bu adres operatörlerin paylaşımlı adres aralığında. Modeminizde görüyorsanız WAN adresini genel IP’nizle karşılaştırın.")
      : (en ? "This is a special-purpose address. Enter a public IP address for a location lookup." : "Bu adres özel amaçlı bir aralıkta. İnternetteki konumunu sorgulamak için genel bir IP adresi gerekir."));
     if (interaction === "user") usageEvent("lookup_guidance",{language:lang,entry_point:primaryHeading?"home":"lookup"});
     return;
    }
   }
  }
  setInvalidTarget(false);
  const checkingConnection = primaryHeading && !value.trim();
  if (primaryHeading) setPendingTarget(value.trim());

  const controller=new AbortController(); request.current=controller;
  setBusy(true);setError("");setResult(null);
  try {
   const params=new URLSearchParams({format:"json"}); if(value.trim()) params.set("ip",value.trim());
   const response=await toolFetch(`/api/ip?${params}`,{signal:controller.signal,cache:"no-store"},interaction);
   const data:IpResult=await response.json();
   if(!response.ok || data.success===false || !data.ip || !calculateIpFormats(data.ip)) {
    if ((primaryHeading || compactSearch) && data.error==="public_ip_required" && !controller.signal.aborted) {
     setError((en ? "No public address found. Check the domain spelling or address type." : "Genel bir IP adresi alınamadı. Alan adının yazılışını veya adres türünü kontrol edin."));
     return;
    }
    throw new Error("lookup_failed");
   }
   if (controller.signal.aborted) return;
   if (checkingConnection) {
    const current = calculateIpFormats(data.ip);
    if (!current) throw new Error("invalid_address");
    const previous = calculateIpFormats(connectionAddress);
    if (interaction === "user" && previous) {
     const unchanged = current.version === previous.version && current.hex === previous.hex;
     setComparison(unchanged ? (en ? "Your public address is unchanged." : "Son kontrolden beri genel IP adresiniz aynı.") : (en ? "Your public address has changed." : "Son kontrolden beri genel IP adresiniz değişti."));
    }
    setConnectionAddress(data.ip);
   }
   setOwnResult(!value.trim());setResult(data);
  } catch {
   if (controller.signal.aborted) return;
   if (checkingConnection && interaction === "user" && connectionAddress) {
    setComparison((en ? "Check failed. The address above is from the last successful check." : "Güncel kontrol tamamlanamadı. Yukarıdaki adres son başarılı kontrole ait."));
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

  if (initial || !searchFirst) void lookup(initial, "auto");
  return () => request.current?.abort();
 }, [searchFirst, manualOnly]);
 const unknown=en?"Unavailable":"Bilinmiyor";
 const cells=result?[[en?"Approximate location":"Yaklaşık konum",Array.from(new Set([result.city,result.region,result.country].filter(Boolean))).join(", ")],[en?"Internet service provider":"İnternet servis sağlayıcısı",result.isp],["ASN",result.asn],[en?"Organisation":"Kuruluş",result.org],[en?"Time zone":"Saat dilimi",result.timezone],[en?"Data source":"Veri kaynağı",result.source]]:[];
 const addressSummary = result && <AddressLine key={result.ip} address={result.ip} lang={lang}
  label={ownResult ? (en ? "Your public IP address" : "Bağlantınızın genel IP adresi") : (en ? "IP lookup result" : "Sorgulanan IP adresi")} />;
 const checked = result?.checkedAt ? new Date(result.checkedAt) : null;
 const resultTime = checked && Number.isFinite(checked.getTime()) ? checked.toLocaleTimeString(en?"en-GB":"tr-TR") : null;
 const requiresTarget = searchFirst || primaryHeading;
 // A user lookup can supersede the background connection check.
 const lookupBusy = primaryHeading ? busy && !checkingSelf && query.trim() === pendingTarget : busy;
 const searchForm = (
  <>
  {acceptUrl && <div className="space-y-1">
   <label htmlFor="public-ip-query" className="block font-semibold">{primaryHeading ? (en ? "Look up another IP address or website" : "Başka bir IP veya web sitesi sorgula") : "IP adresi, alan adı veya bağlantı"}</label>
   {!compactSearch && !primaryHeading && <p id="lookup-hint" className="text-sm text-slate-600 dark:text-slate-300">Bağlantı yapıştırırsanız yalnızca alan adı veya IP sorgulanır. Sayfa yolu ve bağlantı parametreleri gönderilmez.</p>}
  </div>}
  <form onSubmit={event => {
   event.preventDefault();
   if (primaryHeading && lookupBusy) return;
   if (!requiresTarget || query.trim()) void lookup(query);
  }} className="grid grid-cols-2 gap-2 sm:flex sm:flex-row">
   {!acceptUrl && <label className="sr-only" htmlFor="public-ip-query">{en ? "IP address or domain" : "IP adresi veya alan adı"}</label>}
   <input autoCapitalize="none" autoCorrect="off" enterKeyHint="search" id="public-ip-query" ref={queryInput} required={requiresTarget} value={query}
    onChange={event => {setInvalidTarget(false); setLocalHint(""); setQuery(event.target.value);}}
    aria-invalid={invalidTarget || undefined}
    aria-describedby={invalidTarget ? "lookup-error lookup-hint" : acceptUrl ? "lookup-hint" : undefined} maxLength={acceptUrl ? 8192 : 253} spellCheck={false} autoComplete="off" placeholder={placeholder || (en ? "IP or domain, e.g. 1.1.1.1" : "IP veya alan adı, ör. 1.1.1.1")}
    className="scroll-mt-24 col-span-2 flex-1 min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent p-3" />
   <button disabled={lookupBusy || (requiresTarget && !query.trim())}
    className={`${primaryHeading ? "col-span-2" : "col-span-1"} rounded-xl bg-blue-600 text-white px-3 py-3 disabled:opacity-50 flex items-center justify-center gap-2`}>
    <Search size={18}/>{lookupBusy && (!primaryHeading || !!query) ? (en ? "Looking up…" : "Sorgulanıyor…") : buttonLabel || (en ? "Look up" : "Sorgula")}
   </button>
   {!primaryHeading && <button type="button" disabled={busy} onClick={() => {setQuery(""); void lookup();}}
    className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-3">{en ? "My IP" : "IP adresim"}</button>}
  </form>
  {(compactSearch || primaryHeading) && <p id="lookup-hint" className="text-sm text-slate-600 dark:text-slate-300">{en ? "Enter a domain or paste a link. Only the hostname or IP is submitted." : "Örneğin ipbulucu.org yazın veya bir bağlantı yapıştırın. Yalnızca alan adı ya da IP sorgulanır."}</p>}
  {suggestion ? <div id="lookup-error" role="alert" data-nosnippet="" className="space-y-2">
   <p>{en ? "You pasted an IP address with a label. No lookup has been sent." : "Etiketle birlikte bir IP adresi yapıştırdınız. Henüz sorgu yapılmadı."}</p>
   <button type="button" className="rounded-xl border px-4 py-3 text-sm font-semibold break-all"
    onClick={() => {
     setQuery(suggestion);
     setInvalidTarget(false);
     queryInput.current?.focus();
     usageEvent("lookup_corrected", {tool_name:"ip", language:lang, interaction:"user"});
    }}>{en ? "Use only " : "Yalnızca "}<bdi dir="ltr">{suggestion}</bdi>{!en && " adresini kutuya al"}</button>
   <p className="text-sm">{en ? "Check the address, then select Look up." : "Adresi kontrol edip Sorgula’ya basın."}</p>
  </div> : invalidTarget && <p id="lookup-error" role="alert" className="text-red-700 dark:text-red-300">
   {compactSearch ? "Tek bir IP adresi, alan adı veya web bağlantısı girin. Mesaj metnini, kullanıcı bilgilerini ve diğer adresleri silin. Sorgu gönderilmedi." : en ? "Enter an IP, domain or HTTP(S) URL without credentials." : "Adresi kontrol edin. IP adresi, alan adı veya kullanıcı bilgisi içermeyen bir HTTP(S) bağlantısı girin."}
  </p>}
  </>
 );
 const details = <div aria-live="polite" aria-busy={busy} data-nosnippet="" className="space-y-3">
  {error && <p role="alert" className="text-red-700 dark:text-red-300">{error}</p>}
  {localHint && <p role="status" className="rounded-xl bg-amber-50 p-4 text-amber-950 dark:bg-amber-950 dark:text-amber-100">
   {localHint} <a href={en ? "#private-ip" : "/ip-tespit-etme/#adres-turu"} className="underline">{en ? "About private addresses" : "Adres türünü kontrol et"}</a>
  </p>}
  {result && <>
   {(!primaryHeading || !ownResult) && addressSummary}
   {result.geoStatus==="unavailable" ? <p className="text-amber-700 dark:text-amber-300 text-sm">
    {en?"IP detected. Location data is currently unavailable.":"IP adresi bulundu. Konum ve sağlayıcı verisi şu anda alınamadı."}
   </p> : <dl className="grid grid-cols-2 gap-2 md:grid-cols-3">
    {cells.map(([label,value])=><div key={label} className="min-w-0 rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
     <dt className="mb-1 text-xs text-slate-600 dark:text-slate-300">{label}</dt>
     <dd className="break-words font-semibold text-sm md:text-base">{value||unknown}</dd>
    </div>)}
   </dl>}
   <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
    {resultTime && <span>{en?"Checked":"Son kontrol"} <time dateTime={result.checkedAt}>{resultTime}</time></span>}
    {(primaryHeading || compactSearch) && result.geoStatus==="available" && typeof result.latitude==="number" && typeof result.longitude==="number" &&
     <a className="underline text-blue-700 dark:text-blue-300" href="#ip-harita">{en ? "View approximate location on the map" : "Yaklaşık konumu haritada gör"}</a>}
   </div>
  </>}
 </div>;
 const records = domain && <DomainAddresses key={domain} host={domain} en={en} current={result?.ip} busy={busy}
   select={ip=>{void lookup(ip,"user",true);}}/>;
 const connectionFacts = <>
  {trHome && ownResult && result && <h2 className="text-lg font-semibold">Bağlantımın ağ bilgileri</h2>}
  {primaryHeading && busy && checkingSelf && <div className="grid grid-cols-2 gap-2 md:grid-cols-3" role="status">
   <span className="sr-only">{en ? "Checking network and location…" : "Ağ ve konum bilgileri kontrol ediliyor…"}</span>
   {(en ? ["Approximate location","Internet service provider","ASN","Organisation","Time zone","Data source"] : ["Yaklaşık konum","İnternet servis sağlayıcısı","ASN","Kuruluş","Saat dilimi","Veri kaynağı"]).map(label=>
     <div key={label} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><span className="block text-xs text-slate-600 dark:text-slate-300">{label}</span><span aria-hidden="true">…</span></div>)}
  </div>}
  {primaryHeading && ownResult && result && details}
 </>;
 return <><section className="rounded-3xl border border-blue-200 dark:border-blue-900 bg-white dark:bg-slate-900 p-4 md:p-6 shadow-sm space-y-4">
  {compactSearch ? <h2 className="sr-only">{title}</h2> : <div>
   {!primaryHeading && <div className="flex items-center gap-2 text-blue-600 text-sm font-semibold mb-3"><Globe size={18}/> IPBulucu.org</div>}
   <Heading className="text-2xl md:text-3xl font-bold">{title||(en?"What is my IP address?":"IP adresim nedir?")}</Heading>
   {!primaryHeading && <p className="text-sm text-slate-500 mt-3">{acceptUrl ? "Kendi bağlantınızı kontrol etmek için IP adresim düğmesini kullanın." : searchFirst ? "Bir genel IP adresi veya alan adı girin. Kendi bağlantınızı sorgulamak için IP adresim düğmesini kullanın." : en?"Find your public IPv4/IPv6 address or look up an IP or domain. Location is approximate.":"Genel IPv4/IPv6 adresinizi görün veya bir IP / alan adı sorgulayın. Konum bilgisi yaklaşık bir tahmindir."}</p>}
  </div>}
  {primaryHeading && <noscript><a className="text-blue-600 underline" href="/api/ip?format=text">{en ? "Show my public IP as plain text" : "Genel IP adresimi düz metin olarak göster"}</a></noscript>}
  {primaryHeading && <div id={trHome ? "genel-ip" : undefined} className="scroll-mt-24" hidden={!connectionAddress && !busy && !!result} aria-live="polite" data-nosnippet="">
    {connectionAddress ? <AddressLine key={connectionAddress} address={connectionAddress} lang={lang} label={en ? "Your public IP address" : "Genel IP numaranız"} /> : <>
      <strong className="block select-all break-all font-mono text-2xl md:text-3xl" ref={initialElement} suppressHydrationWarning data-ipb-initial="">…</strong>
      {busy && <span className="text-sm text-slate-500">{en ? "Loading connection details…" : "Bağlantı bilgileri yükleniyor…"}</span>}
    </>}
  </div>}
  {!trHome && connectionFacts}
  {primaryHeading && <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
   <button id={trHome ? "ip-yenile" : undefined} type="button" disabled={busy} onClick={()=>{setQuery("");void lookup();}} className="scroll-mt-24 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 disabled:opacity-50">{en ? "Check my IP again" : "IP adresimi yeniden kontrol et"}</button>
   <a className="text-sm text-blue-700 underline dark:text-blue-300" href={en ? "/en/ip-tracker/" : "/ip-takip/"}>{en ? "Monitor IP changes" : "IP değişimini takip et"}</a>
   <p><a href={en ? "#private-ip" : "#cihazimdaki-ip"} className="text-sm text-blue-700 underline dark:text-blue-300">{en ? "Why does my device show a different IP?" : "Cihazımdaki IP adresi neden farklı?"}</a></p>
   {comparison && <p role="status" className="text-sm">{comparison}</p>}
  </div>}
  {primaryHeading ? <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-700">
    {searchForm}
    {en ? <a className="underline text-sm" href="/en/dns-lookup/">Check DNS records</a> : <a href="/ip-sorgulama/" className="inline-block text-sm text-blue-700 underline dark:text-blue-300 font-semibold"
      onClick={() => usageEvent("tool_open", {tool_name:"ip",language:lang,entry_point:"home_lookup"})}>
      IP adresi sorgulama aracını aç
    </a>}
  </div> : searchForm}
  {trHome && connectionFacts}
  {(!primaryHeading || !ownResult || !result) && details}
  {records}
 {primaryHeading && <AddressMatch address={connectionAddress} en={en}/>}
  <p className="text-sm text-slate-600 dark:text-slate-300">{en?"An IP lookup cannot establish a person's identity, street address, connection speed, VPN safety or CGNAT status.":"Konum, IP kaydından tahmin edilir. Bu sonuç bir kişinin adını veya açık adresini göstermez."}</p><Link prefetch={false} href={en?"/en/tools/":"/araclar/"} className="inline-block text-blue-600 font-semibold">{en?"DNS, Whois, SSL and network tools →":"DNS, Whois, SSL ve ağ araçları →"}</Link>
 </section>
 {(searchFirst || showDetails) && result && <div id="ip-harita" className="scroll-mt-24">
  <IpMap key={result.ip} lat={result.geoStatus==="available"?result.latitude:null}
    lng={result.geoStatus==="available"?result.longitude:null} city={result.city} country={result.country}
    source={result.source} lang={lang}/>
 </div>}
 {children}{showDetails && <LookupNextSteps lang={lang} />}
 {showDetails && result && <IpFormatConverter key={result.ip+"-formats"} ip={result.ip} lang={lang}/>}</>;
}

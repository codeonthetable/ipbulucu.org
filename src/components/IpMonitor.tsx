"use client";
import {useEffect,useState} from "react";
import {toolFetch,usageEvent} from "@/lib/usage";
import {calculateIpFormats} from "@/lib/ip-formats";
export default function IpMonitor({lang="tr"}:{lang?:"tr"|"en"}) {
 const en=lang==="en"; const [active,setActive]=useState(false); const [ip,setIp]=useState(""); const [changed,setChanged]=useState(false);const [error,setError]=useState(false);const [checked,setChecked]=useState("");
 const [checks, setChecks] = useState(0);
 const [changes, setChanges] = useState(0);
 useEffect(() => {
   if (!active) return;
   const controller = new AbortController();
   let previous = "";
   let first = true;
   let timer: ReturnType<typeof setTimeout>;
   async function poll() {
     try {
       const mode = first ? "default" : "monitor_poll";
       first = false;
       const response = await toolFetch("/api/ip?format=text", {cache:"no-store", signal:controller.signal}, "auto", mode);
       const currentIp = (await response.text()).trim();
       const current = calculateIpFormats(currentIp);
       if (!response.ok || !current) throw new Error();
       if (controller.signal.aborted) return;
       if (previous && previous !== current.hex) {
         setChanged(true);
         setChanges(n => n + 1);
         usageEvent("ip_change_detected", {language:lang});
       }
       previous = current.hex;
       setChecks(n => n + 1);
       setIp(currentIp);
       setChecked(new Date().toLocaleTimeString());
       setError(false);
     } catch {
       if (!controller.signal.aborted) setError(true);
     } finally {
       if (!controller.signal.aborted) timer = setTimeout(poll, 60000);
     }
   }
   void poll();
   return () => { controller.abort(); clearTimeout(timer); };
 }, [active, lang]);
 return <section className="max-w-3xl mx-auto space-y-6 py-8"><h1 className="text-3xl font-bold">{en?"IP change monitor":"IP değişim takibi"}</h1><p>{en?"Checks your public IP once a minute while this tab is open. It stops when you close the page. Background timers may be delayed by your browser. Telegram, Discord and server-side notifications are not available.":"Bu sekme açıkken genel IP adresinizi dakikada bir kontrol eder. Sayfayı kapatınca takip durur. Tarayıcı arka plandaki kontrolleri geciktirebilir. Telegram, Discord ve sunucu taraflı bildirim hizmeti mevcut değildir."}</p><button onClick={()=>{if (!active) {setChecks(0);setChanges(0);setIp("");setChecked("");setChanged(false);}setActive(!active);setError(false);usageEvent('monitor_toggle',{state:active?'stop':'start',language:lang});}} className="px-6 py-3 rounded-xl bg-blue-600 text-white">{active?(en?"Stop monitoring":"Takibi durdur"):(en?"Start monitoring":"Takibi başlat")}</button><div aria-live="polite" className="rounded-2xl border p-6 space-y-3"><p>{en ? "Successful checks" : "Başarılı kontrol"}: {checks} · {en ? "Address changes" : "Adres değişimi"}: {changes}</p>{ip&&<p className="font-mono break-all">{ip}</p>}{checked&&<p>{en?"Last check":"Son kontrol"}: {checked}</p>}{error&&<p className="text-red-600">{en?"Check failed; retrying while monitoring is active.":"Kontrol başarısız; takip açıkken tekrar denenecek."}</p>}{changed&&<p className="font-bold text-amber-600">{en?"Your public IP has changed during this session.":"Bu oturum sırasında genel IP adresiniz değişti."}</p>}{!active&&<p>{en?"Monitoring is stopped.":"Takip durduruldu."}</p>}</div>
   <h2 className="text-xl font-semibold">{en ? "How often did my public IP change?" : "Genel IP adresim kaç kez değişti?"}</h2>
   <p>{en ? "The first successful check sets the baseline. Each later check compares the address with the previous successful reading. A switch between IPv4 and IPv6 counts as a change. Changes between checks may be missed." : "İlk başarılı kontrol başlangıç adresini belirler. Sonraki kontroller bir önceki başarılı sonuçla karşılaştırılır. IPv4 ile IPv6 arasındaki geçiş de değişim sayılır. Kontroller arasında gerçekleşen değişiklikler gözden kaçabilir."}</p>
   <p>{en ? "Stopping keeps the totals visible. Restarting resets them. For a single check, " : "Durdurduğunuzda sayılar görünür kalır. Yeniden başlatınca sıfırlanır. Tek seferlik kontrol için "}<a className="underline" href={en ? "/en/" : "/"}>{en ? "check your current public IP and ISP" : "genel IP adresinizi ve sağlayıcınızı görün"}</a>.</p>
 </section>;
}

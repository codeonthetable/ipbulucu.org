"use client";
import { useEffect, useRef, useState } from "react";
import { calculateIpFormats } from "@/lib/ip-formats";
import { toolFetch } from "@/lib/usage";
import AddressMatch from "./AddressMatch";

export default function ConnectionAddress() {
  const initial = useRef<HTMLElement>(null);
  const [address, setAddress] = useState("");
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const original = initial.current?.textContent || "";
    if (calculateIpFormats(original)) { setAddress(original); return; }
    const controller = new AbortController();
    async function readAddress() {
      try {
        const response = await toolFetch("/api/ip?format=text", {
          signal: controller.signal, cache: "no-store",
        }, "auto");
        const value = (await response.text()).trim();
        if (!response.ok || !calculateIpFormats(value)) throw new Error();
        if (!controller.signal.aborted) setAddress(value);
      } catch {
        if (!controller.signal.aborted) setUnavailable(true);
      }
    }
    void readAddress();
    return () => controller.abort();
  }, []);
  return <>
    <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-slate-900">
      <p className="font-semibold">Bağlantınızın genel IP adresi</p>
      <div role="status" data-nosnippet="">
        <strong ref={initial} suppressHydrationWarning className="select-all break-all font-mono text-xl" data-ipb-initial="">{address || "…"}</strong>
        {unavailable && <a className="underline" href="/api/ip?format=text">Adresi düz metin olarak yeniden sorgulayın</a>}
      </div>
    </div>
    <AddressMatch address={address}/>
  </>;
}

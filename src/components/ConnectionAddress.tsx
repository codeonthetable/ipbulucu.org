"use client";

import { useEffect, useState } from "react";
import { calculateIpFormats } from "@/lib/ip-formats";
import { toolFetch } from "@/lib/usage";

export default function ConnectionAddress() {
  const [address, setAddress] = useState("");
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function readAddress() {
      try {
        const response = await toolFetch("/api/ip?format=text", {
          signal: controller.signal,
          cache: "no-store",
        }, "auto");
        if (!response.ok) throw new Error("Address unavailable");
        const value = (await response.text()).trim();
        if (!calculateIpFormats(value)) throw new Error("Invalid address");
        if (!controller.signal.aborted) setAddress(value);
      } catch {
        if (!controller.signal.aborted) setUnavailable(true);
      }
    }
    void readAddress();
    return () => controller.abort();
  }, []);

  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-slate-900">
      <p className="font-semibold">Bağlantınızın genel IP adresi</p>
      <div role="status" data-nosnippet="">
        {address
          ? <strong className="select-all break-all font-mono text-xl">{address}</strong>
          : <a className="text-blue-600 underline" href="/api/ip?format=text">
              {unavailable ? "Adres alınamadı. Düz metin olarak yeniden deneyin." : "IP adresimi düz metin olarak göster"}
            </a>}
      </div>
    </div>
  );
}

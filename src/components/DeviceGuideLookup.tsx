"use client";

import { useEffect, useRef, useState } from "react";
import InteractiveIpFinder from "./InteractiveIpFinder";

export default function DeviceGuideLookup() {
  const disclosure = useRef<HTMLDetailsElement>(null);
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    // Keep existing links with a lookup target functional.
    if (disclosure.current && new URLSearchParams(window.location.search).get("ip")) {
      disclosure.current.open = true;
      setActivated(true);
    }
  }, []);

  return (
    <details ref={disclosure} className="space-y-3" onToggle={event => {
      if (event.currentTarget.open) setActivated(true);
    }}>
      <summary className="cursor-pointer font-semibold">
        Bu rehberden ayrılmadan bağlantımı kontrol et
      </summary>
      {activated && <InteractiveIpFinder
        defaultTitle="Bağlantım internette hangi IP ile görünüyor?"
        placeholder="IP adresi veya alan adı"
        buttonLabel="Sorgula"
      />}
      <noscript><a className="underline" href="/">Genel IP adresimi göster</a></noscript>
    </details>
  );
}

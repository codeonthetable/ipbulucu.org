import { calculateIpFormats } from "./ip-formats";

// Only the hostname is sent to the existing IP API. Never fetch the pasted URL.
export function lookupTarget(input: string): string | null {
  const value = input.trim();
  if (!value || value.length > 8192 || /[\s\\\u0000-\u001f\u007f]/u.test(value)) return null;
  if (calculateIpFormats(value)) return value;
  const address = value.replace(/^https?:\/\//i, "");
  const authority = address.split(/[/?#]/, 1)[0];
  if (!authority || /[@%]/.test(authority) || authority.endsWith(":")) return null;
  try {
    const url = new URL("https://" + address);
    const host = url.hostname.replace(/\.$/, "");
    if (host.startsWith("[")) return host.slice(1, -1);
    // Avoid URL's implicit interpretation of short, octal or hexadecimal IPs.
    if (/^[\d.]+$/.test(host)) return authority.split(":")[0] === host ? host : null;
    if (host.length > 253 || !host.includes(".")) return null;
    const label = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
    return host.split(".").every(part => label.test(part)) ? host : null;
  } catch {
    return null;
  }
}

// Recover only an explicitly labelled, single address. Never guess from arbitrary
// prose, lists, credentials, or log lines. The user must confirm before lookup.
export function labelledAddress(input: string): string | null {
  if (input.length > 128) return null;
  const match = /^(?:[iİ]p(?:v[46])?(?:[ \t]+(?:adres[iİ]|address))?)[ \t]*[:=][ \t]*([a-f0-9.:]+)$/i.exec(input.trim());
  return match && calculateIpFormats(match[1]) ? match[1] : null;
}

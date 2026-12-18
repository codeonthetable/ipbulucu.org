import { calculateIpFormats } from "./ip-formats";

// Classify well-defined ranges only. Never assume the remaining addresses are routable.
export function addressKind(input: string) {
  const value = input.trim();
  if (!value || value.length > 45) return "invalid";
  const parsed = calculateIpFormats(value);
  if (!parsed) return "invalid";
  if (parsed.expanded) {
    const parts = parsed.expanded.split(":").map(group => parseInt(group, 16));
    const first = parts[0];
    if (parsed.decimal === "0") return "unspecified";
    if (parsed.decimal === "1") return "loopback";
    if (parts.slice(0,5).every(n => n === 0) && parts[5] === 65535) return "mapped";
    if ((first & 0xfe00) === 0xfc00) return "uniqueLocal";
    if ((first & 0xffc0) === 0xfe80) return "linkLocal";
    if ((first & 0xff00) === 0xff00) return "multicast";
    if ((first === 0x2001 && parts[1] === 0xdb8) ||
        (first === 0x3fff && parts[1] < 0x1000)) return "example";
    return "other";
  }
  const [a,b,c] = value.split(".").map(Number);
  if (parsed.decimal === "0") return "unspecified";
  if (a === 127) return "loopback";
  if (a === 169 && b === 254) return "linkLocal";
  if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return "private";
  if (a === 100 && b >= 64 && b <= 127) return "shared";
  if (a >= 224 && a < 240) return "multicast";
  if ((a === 192 && b === 0 && c === 2) || (a === 198 && b === 51 && c === 100)
      || (a === 203 && b === 0 && c === 113)) return "example";
  return "other";
}

import { calculateIpFormats } from "./ip-formats";

export type DeviceRows =
  | { kind: "identified"; device: string; gateway?: string }
  | { kind: "multiple" | "missing" | "gateway_only" | "too_long" };

// Only explicit Windows labels identify the role of an address. Never infer it
// from its order or from the last octet. Discard all other adapter details.
function address(raw: string) {
  const ip = raw.replace(/\s*\((?:preferred|tercih edilen)\)$/iu, "").trim();
  if (calculateIpFormats(ip)?.version !== "IPv4") return;
  const first = Number(ip.split(".")[0]);
  if (first > 0 && first !== 127 && first < 224) return ip;
}

export function readDeviceRows(text: string): DeviceRows {
  if (text.length > 16384) return {kind:"too_long"};
  const lines = text.split(/\r\n?|\n/).map(line => line.trim());
  let device: string | undefined, gateway: string | undefined;
  let seenDevice = false, seenGateway = false, boundary = false;
  for (const [i, line] of lines.entries()) {
    const row = /^(IPv4 (?:Adresi|Address)|Varsayılan Ağ Geçidi|Default Gateway)[.\s]*:\s*(.*)$/iu.exec(line);
    if (!row) {
      if ((seenDevice || seenGateway) && (!line || /^[^:]+:$/.test(line))) boundary = true;
      continue;
    }
    const isDevice = /^ipv4/i.test(row[1]);
    if (boundary || (isDevice ? seenDevice : seenGateway)) return {kind:"multiple"};
    if (isDevice) {
      seenDevice = true;
      device = address(row[2]);
    } else {
      seenGateway = true;
      gateway = address(row[2]);
      // Dual-stack output can put the IPv4 gateway below an IPv6 gateway.
      if (row[2].includes(":")) gateway = address(lines[i+1] ?? "");
    }
  }
  if (!device) return {kind:gateway && !seenDevice ? "gateway_only" : "missing"};
  return {kind:"identified",device,gateway};
}

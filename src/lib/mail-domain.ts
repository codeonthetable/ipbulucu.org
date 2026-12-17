import { lookupTarget } from "./lookup-target";

// A DNS check needs only the domain. Never forward a local part, URL path or query.
export function mailDomain(input: string): string | null {
  const value = input.trim();
  if (!value || value.length > 8192) return null;
  let candidate = value;
  if (value.includes("@") && !/^https?:\/\//i.test(value)) {
    const mailbox = /^[^\s@:/\\?#<>,;]+@([^\s@:/\\?#<>,;]+)$/u.exec(value);
    if (!mailbox) return null;
    candidate = mailbox[1];
  }
  const host = lookupTarget(candidate);
  if (!host || !host.includes(".") || host.includes(":") || /^([0-9]+\.)+[0-9]+$/.test(host)) {
    return null;
  }
  return host;
}

// The certificate checker connects to TCP 443. Only send the parsed host to the API.
export function sslHost(input: string): string | null {
  const value = input.trim();
  if (!value || /[\\\u0000-\u001f]/.test(value) || /^[/?#]/.test(value)) return null;
  const bareIPv6 = /^[a-f\d:.]+$/i.test(value) && value.split(":").length > 2;
  const candidate = bareIPv6 ? `[${value}]` : value;
  try {
    const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return null;
    if (url.port && url.port !== "443") return null;
    return url.hostname.replace(/^\[|\]$/g, "") || null;
  } catch {
    return null;
  }
}

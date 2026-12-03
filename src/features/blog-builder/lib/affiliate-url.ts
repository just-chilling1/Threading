/** Accepts google.com, www.google.com, http(s)://… (or text before a pasted link) and returns a full URL, or "" if it is not a web link. */
export function normalizeAffiliateUrl(raw: string): string {
  let url = (raw ?? "").trim();
  if (!url) return "";

  const lower = url.toLowerCase();
  const httpsIdx = lower.indexOf("https://");
  const httpIdx = lower.indexOf("http://");

  if (httpsIdx > 0) url = url.slice(httpsIdx);
  else if (httpIdx > 0) url = url.slice(httpIdx);
  else if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(url) && !/^https?:\/\//i.test(url)) return "";
  else if (!/^https?:\/\//i.test(url)) url = `https://${url.replace(/^\/+/, "")}`;

  return url;
}

export function isValidAffiliateUrl(raw: string): boolean {
  const url = normalizeAffiliateUrl(raw);
  if (!url || /\s/.test(url)) return false;

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    return parsed.hostname.includes(".");
  } catch {
    return false;
  }
}

export function detectLinkNetwork(url: string): "digistore" | "amazon" | "other" {
  const lower = url.toLowerCase();
  if (lower.includes("digistore24") || lower.includes("digistore")) return "digistore";
  if (lower.includes("amazon.")) return "amazon";
  return "other";
}

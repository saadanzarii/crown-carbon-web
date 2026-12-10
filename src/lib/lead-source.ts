export const leadSources = {
  google: "Google",
  google_business_profile: "Google Business Profile",
  other_search: "Other search engine",
  linkedin: "LinkedIn",
  indiamart: "IndiaMART",
  tradeindia: "TradeIndia",
  whatsapp: "WhatsApp",
  email: "Email link",
  referral: "Other referral",
  direct_unknown: "Direct or unknown",
} as const;

export type LeadSource = keyof typeof leadSources;
type Choice = "allow" | "decline";
const preferenceCookie = "cc_source_choice";
const sourceCookie = "cc_quote_source";
const preferenceAge = 180 * 24 * 60 * 60;
const noticeVersion = "v1";

function isSource(value: string): value is LeadSource {
  return Object.prototype.hasOwnProperty.call(leadSources, value);
}

export function classifySource(url: URL, referrer: string): LeadSource | null {
  const tagged = (url.searchParams.get("utm_source") || "").trim().toLowerCase();
  if (isSource(tagged)) return tagged;
  if (!referrer) return tagged ? "referral" : "direct_unknown";
  let host: string;
  try { host = new URL(referrer).hostname; } catch { return "direct_unknown"; }
  if (host.replace(/^www\./,"") === url.hostname.replace(/^www\./,"")) return null;
  const from = (domain: string) => host === domain || host.endsWith("." + domain);
  if (from("google.com") || from("google.co.in") || from("google.co.uk")) return "google";
  if (from("bing.com") || from("duckduckgo.com") || from("search.yahoo.com")) return "other_search";
  if (from("linkedin.com") || from("lnkd.in")) return "linkedin";
  if (from("indiamart.com")) return "indiamart";
  if (from("tradeindia.com")) return "tradeindia";
  if (from("whatsapp.com") || from("wa.me")) return "whatsapp";
  return "referral";
}

function readCookie(name: string) {
  try {
    const prefix = name + "=";
    return document.cookie.split(";").map(part=>part.trim())
      .find(part=>part.startsWith(prefix))?.slice(prefix.length) || "";
  } catch { return ""; }
}

function writeCookie(name: string, value: string, maxAge?: number) {
  const age = maxAge === undefined ? "" : "; Max-Age=" + maxAge;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  try { document.cookie = name + "=" + value + "; Path=/; SameSite=Lax" + age + secure; }
  catch { /* Visitors can still request a quote with cookies disabled. */ }
}

export function sourceChoice(): Choice | null {
  const value = readCookie(preferenceCookie);
  if (value === "v1-allow") return "allow";
  if (value === "v1-decline") return "decline";
  return null;
}

export function rememberVisit() {
  if (sourceChoice() !== "allow" || isSource(readCookie(sourceCookie))) return;
  const source = classifySource(new URL(location.href), document.referrer);
  if (source) writeCookie(sourceCookie, source);
}

export function chooseSourceCookies(choice: Choice) {
  writeCookie(preferenceCookie, noticeVersion + "-" + choice, preferenceAge);
  if (choice === "allow") rememberVisit();
  else writeCookie(sourceCookie, "", 0);
}

export function quoteAttribution() {
  if (sourceChoice() !== "allow") return undefined;
  rememberVisit();
  const source = readCookie(sourceCookie);
  return isSource(source) ? {source, notice_version: noticeVersion, consent: true as const} : undefined;
}

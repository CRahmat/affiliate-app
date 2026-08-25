import crypto from "node:crypto";

/**
 * Identitas pengunjung dibuat dari hash IP + User-Agent yang di-salt dengan
 * tanggal hari ini. Karena salt berganti tiap hari, hash-nya juga berganti —
 * satu orang tidak bisa dilacak lintas hari, dan IP mentah tidak pernah disimpan.
 */
export function visitorHashFrom(headers: Headers): string {
  const ip =
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headers.get("x-real-ip") ??
    "unknown";
  const userAgent = headers.get("user-agent") ?? "unknown";
  const salt = `${process.env.SESSION_SECRET ?? "dev-secret"}:${new Date().toISOString().slice(0, 10)}`;

  return crypto.createHash("sha256").update(`${salt}:${ip}:${userAgent}`).digest("hex");
}

const BOT_PATTERN = /bot|crawler|spider|crawling|headless|slurp|curl|wget|python-requests|axios|postman|lighthouse|pingdom|monitor/i;

export function isBot(userAgent: string | null): boolean {
  if (!userAgent) return true;
  return BOT_PATTERN.test(userAgent);
}

export type DeviceType = "mobile" | "tablet" | "desktop";

export function parseDevice(userAgent: string | null): DeviceType {
  if (!userAgent) return "desktop";
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(userAgent)) return "tablet";
  if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(userAgent)) return "mobile";
  return "desktop";
}

export type ReferrerSource =
  | "instagram"
  | "tiktok"
  | "facebook"
  | "youtube"
  | "whatsapp"
  | "twitter"
  | "google"
  | "direct"
  | "other";

const REFERRER_RULES: { pattern: RegExp; source: ReferrerSource }[] = [
  { pattern: /instagram\.com|ig\.me/i, source: "instagram" },
  { pattern: /tiktok\.com/i, source: "tiktok" },
  { pattern: /facebook\.com|fb\.com|fb\.me/i, source: "facebook" },
  { pattern: /youtube\.com|youtu\.be/i, source: "youtube" },
  { pattern: /whatsapp\.com|wa\.me/i, source: "whatsapp" },
  { pattern: /twitter\.com|x\.com|t\.co/i, source: "twitter" },
  { pattern: /google\./i, source: "google" },
];

export function parseReferrer(
  referrer: string | null | undefined,
  selfHost: string | null
): { referrerHost: string | null; referrerSource: ReferrerSource } {
  if (!referrer) return { referrerHost: null, referrerSource: "direct" };

  let host: string;
  try {
    host = new URL(referrer).host;
  } catch {
    return { referrerHost: null, referrerSource: "direct" };
  }

  // Navigasi di dalam situs sendiri bukan sumber trafik baru.
  if (selfHost && host === selfHost) return { referrerHost: null, referrerSource: "direct" };

  const matched = REFERRER_RULES.find((rule) => rule.pattern.test(host));
  return { referrerHost: host, referrerSource: matched?.source ?? "other" };
}

/**
 * Geo hanya tersedia kalau situs berjalan di belakang platform yang menyuntikkan
 * header lokasi (Vercel / Cloudflare). Di localhost hasilnya null.
 */
export function geoFromHeaders(headers: Headers): { country: string | null; city: string | null } {
  const country =
    headers.get("x-vercel-ip-country") ?? headers.get("cf-ipcountry") ?? null;
  const rawCity = headers.get("x-vercel-ip-city") ?? headers.get("cf-ipcity") ?? null;
  const city = rawCity ? decodeURIComponent(rawCity) : null;

  return { country, city };
}

export type PageType = "product" | "page" | "other";

export function parsePath(path: string): { pageType: PageType; slug: string | null; searchTerm: string | null } {
  const [pathname] = path.split("?");

  if (pathname.startsWith("/produk/")) {
    return { pageType: "product", slug: pathname.slice("/produk/".length) || null, searchTerm: null };
  }
  if (pathname === "/halaman" || pathname.startsWith("/halaman/")) {
    return { pageType: "page", slug: null, searchTerm: null };
  }
  return { pageType: "other", slug: null, searchTerm: null };
}

// ---------- Rate limit sederhana (in-memory, per proses) ----------

const RATE_LIMIT_MAX = 60;
const RATE_LIMIT_WINDOW_MS = 60_000;
const hits = new Map<string, { count: number; resetAt: number }>();

export function isRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = hits.get(key);

  if (!entry || now > entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    if (hits.size > 5000) {
      for (const [k, v] of hits) if (now > v.resetAt) hits.delete(k);
    }
    return false;
  }

  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX;
}

// ---------- Dedupe pageview (in-memory, per proses) ----------
//
// React (StrictMode di dev, atau Suspense saat hydration) bisa memicu efek
// PageViewTracker lebih dari sekali untuk navigasi yang sama, sehingga satu
// kunjungan tercatat beberapa kali. Kunjungan yang sama (visitor + path) dalam
// jendela waktu singkat dianggap satu event saja.
const DEDUPE_WINDOW_MS = 5_000;
const recentPageviews = new Map<string, number>();

export function isDuplicatePageview(key: string): boolean {
  const now = Date.now();
  const lastSeenAt = recentPageviews.get(key);

  if (lastSeenAt !== undefined && now - lastSeenAt < DEDUPE_WINDOW_MS) {
    return true;
  }

  recentPageviews.set(key, now);
  if (recentPageviews.size > 5000) {
    for (const [k, t] of recentPageviews) if (now - t >= DEDUPE_WINDOW_MS) recentPageviews.delete(k);
  }
  return false;
}

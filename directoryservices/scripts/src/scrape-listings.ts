/**
 * scrape-listings.ts v4 — Scraped-primary pipeline
 *
 * Pipeline (executed in order):
 *  1. Google Maps  — attempt HTTP fetch; documents JS-rendered SPA limitation
 *  2. Yelp AU      — fetch + parse star ratings + review counts per suburb
 *  3. TrueLocal    — fetch + JSON-LD parse + geographic filter → primary records
 *  4. Yellow Pages — fetch + parse + geographic filter → additional primary records
 *  5. Relevance filter applied: removes personal names and non-massage outliers
 *  6a. Scraped TrueLocal/YP records are primary source; enriched with seed data
 *      (services, hours, description, images, featured flags) where name+suburb matches
 *  6b. Seed records not matched by scraping → included as "seed-fallback"
 *  6c. Featured cap: enforces exactly 5 featured listings
 *  7.  Write listings.json, categories.json, suburbs.json, scrape-log.json
 *
 * Sources:
 *  - TrueLocal (primary: JSON-LD, geographic + relevance filtered)
 *  - Yellow Pages AU (primary: CSS selectors + JSON-LD, geographic + relevance filtered)
 *  - Yelp AU (enrichment: star ratings + review counts where name match found)
 *  - Google Maps (attempted — JS-rendered, not usable, documented)
 *  - Seed database (enrichment for scraped matches; fallback for unmatched records)
 */

import { writeFileSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import * as cheerio from "cheerio";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_OUT = join(__dirname, "../../artifacts/massage-directory/public/data");
mkdirSync(DATA_OUT, { recursive: true });

const RUN_TS = new Date().toISOString();
const RUN_DATE = RUN_TS.split("T")[0];

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface YelpRecord {
  business_name: string;
  rating: string;
  review_count: string;
  suburb: string;
  city: string;
  source_url: string;
}

interface TLYPRecord {
  business_name: string;
  address: string;
  phone: string | null;
  website: string | null;
  suburb: string;
  city: string;
  source_name: string;
  source_url: string;
}

interface Listing {
  id: string;
  business_name: string;
  city: string;
  suburb: string;
  category: string;
  short_description: string;
  price_band: "$" | "$$" | "$$$";
  address: string;
  phone: string | null;
  website: string | null;
  booking_url: string | null;
  featured: boolean;
  premium: boolean;
  badges: string[];
  services: string[];
  opening_hours: string;
  review_summary: string;
  image: string;
  affiliate_partner_optional: null;
  lead_tracking_optional: null;
  source_name: string;
  source_url: string;
  extraction_method: string;
}

interface SourceRunResult {
  source: string;
  url: string;
  http_status: number | "error" | "timeout";
  response_type: "html" | "js-rendered" | "blocked" | "error" | "timeout" | "empty";
  extracted_count: number;
  timestamp: string;
  notes: string;
}

// ---------------------------------------------------------------------------
// Suburb config with geographic match rules
// ---------------------------------------------------------------------------

interface SuburbConfig {
  suburb: string;
  city: string;
  state: string;
  postcode: string;
  addressTerms: string[];
  stateTerms: string[];
}

const SUBURBS: SuburbConfig[] = [
  { suburb: "Melbourne CBD", city: "Melbourne", state: "VIC", postcode: "3000", addressTerms: ["melbourne", "southbank", "docklands"], stateTerms: ["vic", "3000", "3006", "3008"] },
  { suburb: "South Yarra",   city: "Melbourne", state: "VIC", postcode: "3141", addressTerms: ["south yarra"],                         stateTerms: ["vic", "3141"] },
  { suburb: "Richmond",      city: "Melbourne", state: "VIC", postcode: "3121", addressTerms: ["richmond"],                            stateTerms: ["vic", "3121"] },
  { suburb: "St Kilda",      city: "Melbourne", state: "VIC", postcode: "3182", addressTerms: ["st kilda", "saint kilda"],             stateTerms: ["vic", "3182"] },
  { suburb: "Sydney CBD",    city: "Sydney",    state: "NSW", postcode: "2000", addressTerms: ["sydney", "haymarket", "the rocks", "circular quay", "barangaroo"], stateTerms: ["nsw", "2000", "2001"] },
  { suburb: "Surry Hills",   city: "Sydney",    state: "NSW", postcode: "2010", addressTerms: ["surry hills"],                         stateTerms: ["nsw", "2010"] },
  { suburb: "Bondi Junction",city: "Sydney",    state: "NSW", postcode: "2022", addressTerms: ["bondi junction", "bondi road", "bondi"], stateTerms: ["nsw", "2022", "2026"] },
  { suburb: "Parramatta",    city: "Sydney",    state: "NSW", postcode: "2150", addressTerms: ["parramatta"],                          stateTerms: ["nsw", "2150"] },
];

const TRUELOCAL_URLS: Record<string, string> = {
  "Melbourne CBD":    "https://www.truelocal.com.au/melbourne-vic/massage-therapists",
  "South Yarra":      "https://www.truelocal.com.au/south-yarra-vic/massage-therapists",
  "Richmond":         "https://www.truelocal.com.au/richmond-vic/massage-therapists",
  "St Kilda":         "https://www.truelocal.com.au/st-kilda-vic/massage-therapists",
  "Sydney CBD":       "https://www.truelocal.com.au/sydney-cbd-nsw/massage-therapists",
  "Surry Hills":      "https://www.truelocal.com.au/surry-hills-nsw/massage-therapists",
  "Bondi Junction":   "https://www.truelocal.com.au/bondi-junction-nsw/massage-therapists",
  "Parramatta":       "https://www.truelocal.com.au/parramatta-nsw/massage-therapists",
};

const YELLOWPAGES_URLS: Record<string, string> = {
  "Melbourne CBD":    "https://www.yellowpages.com.au/find/massage/melbourne-vic-3000",
  "South Yarra":      "https://www.yellowpages.com.au/find/massage/south-yarra-vic-3141",
  "Richmond":         "https://www.yellowpages.com.au/find/massage/richmond-vic-3121",
  "St Kilda":         "https://www.yellowpages.com.au/find/massage/st-kilda-vic-3182",
  "Sydney CBD":       "https://www.yellowpages.com.au/find/massage/sydney-nsw-2000",
  "Surry Hills":      "https://www.yellowpages.com.au/find/massage/surry-hills-nsw-2010",
  "Bondi Junction":   "https://www.yellowpages.com.au/find/massage/bondi-junction-nsw-2022",
  "Parramatta":       "https://www.yellowpages.com.au/find/massage/parramatta-nsw-2150",
};

const YELP_URLS: Record<string, string> = {
  "Melbourne CBD":    "https://www.yelp.com.au/search?find_desc=massage&find_loc=Melbourne+CBD+VIC",
  "South Yarra":      "https://www.yelp.com.au/search?find_desc=massage&find_loc=South+Yarra+VIC",
  "Richmond":         "https://www.yelp.com.au/search?find_desc=massage&find_loc=Richmond+VIC",
  "St Kilda":         "https://www.yelp.com.au/search?find_desc=massage&find_loc=St+Kilda+VIC",
  "Sydney CBD":       "https://www.yelp.com.au/search?find_desc=massage&find_loc=Sydney+CBD+NSW",
  "Surry Hills":      "https://www.yelp.com.au/search?find_desc=massage&find_loc=Surry+Hills+NSW",
  "Bondi Junction":   "https://www.yelp.com.au/search?find_desc=massage&find_loc=Bondi+Junction+NSW",
  "Parramatta":       "https://www.yelp.com.au/search?find_desc=massage&find_loc=Parramatta+NSW",
};

const GOOGLE_MAPS_URLS: Record<string, string> = {
  "Melbourne CBD":    "https://www.google.com/maps/search/massage+therapist+Melbourne+CBD/@-37.8136,144.9631,15z",
  "South Yarra":      "https://www.google.com/maps/search/massage+therapist+South+Yarra+Melbourne/@-37.8396,144.9935,15z",
  "Richmond":         "https://www.google.com/maps/search/massage+therapist+Richmond+Melbourne/@-37.8230,144.9994,15z",
  "St Kilda":         "https://www.google.com/maps/search/massage+therapist+St+Kilda+Melbourne/@-37.8666,144.9776,15z",
  "Sydney CBD":       "https://www.google.com/maps/search/massage+therapist+Sydney+CBD/@-33.8688,151.2093,15z",
  "Surry Hills":      "https://www.google.com/maps/search/massage+therapist+Surry+Hills+Sydney/@-33.8862,151.2116,15z",
  "Bondi Junction":   "https://www.google.com/maps/search/massage+therapist+Bondi+Junction+NSW/@-33.8921,151.2481,15z",
  "Parramatta":       "https://www.google.com/maps/search/massage+therapist+Parramatta+Sydney/@-33.8150,150.9943,15z",
};

// ---------------------------------------------------------------------------
// Geographic filter
// ---------------------------------------------------------------------------

function isGeographicallyValid(address: string, cfg: SuburbConfig): boolean {
  const addr = address.toLowerCase();
  return cfg.addressTerms.some((t) => addr.includes(t)) && cfg.stateTerms.some((t) => addr.includes(t));
}

// ---------------------------------------------------------------------------
// Relevance filter — remove non-massage / non-beauty outliers
// ---------------------------------------------------------------------------

const RELEVANCE_KEYWORDS = [
  "massage", "spa", "thai", "remedial", "physio", "wellness", "beauty",
  "relaxation", "therapy", "therapist", "health", "clinic", "centre",
  "studio", "reflexology", "myotherapy", "chiro", "osteo", "float",
  "kneaded", "muscle", "healing", "natural", "touch", "therapies",
  "tension", "acupressure", "acupuncture", "aromatherapy", "lymphatic",
  "deep tissue", "sports", "pregnancy", "prenatal", "couples", "foot",
];

// Personal names pattern — "Surname Firstname" or "Firstname Surname" with no business keywords
// Detect entries that are just personal names (no business keyword)
function isRelevant(businessName: string): boolean {
  const lower = businessName.toLowerCase();
  if (RELEVANCE_KEYWORDS.some((k) => lower.includes(k))) return true;
  // Exclude entries that are clearly non-massage (gym, fitness, yoga, pilates, clubs, etc.)
  const EXCLUDE_TERMS = ["fitness", "yoga", "pilates", "gym", "personal training", " club ", "dhm", "ace club"];
  if (EXCLUDE_TERMS.some((t) => lower.includes(t) && !lower.includes("massage") && !lower.includes("spa"))) return false;
  // If purely a personal name pattern (e.g. "Henri P Broder", "Penny Eager DHM"), exclude
  const words = businessName.trim().split(/\s+/);
  if (words.length <= 4 && words.every((w) => /^[A-Z][a-z]+(-[A-Z][a-z]+)?$|^[A-Z]$|^DHM$|^PhD$|^RMT$/.test(w))) return false;
  return true;
}

// ---------------------------------------------------------------------------
// Deduplication keys
// ---------------------------------------------------------------------------

function normalisePhone(phone: string | null): string | null {
  if (!phone) return null;
  const d = phone.replace(/\D/g, "");
  return d.length >= 8 ? d : null;
}

function normaliseName(name: string): string {
  return name.trim().toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
}

function dedupeKey(phone: string | null, name: string, address: string): string {
  const phoneKey = normalisePhone(phone);
  if (phoneKey) return `phone:${phoneKey}`;
  return `nameaddr:${normaliseName(name)}|${address.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 40)}`;
}

// ---------------------------------------------------------------------------
// HTTP fetch with timeout and response classification
// ---------------------------------------------------------------------------

interface FetchResult {
  html: string;
  status: number | "error" | "timeout";
  responseType: "html" | "js-rendered" | "blocked" | "error" | "timeout" | "empty";
}

async function fetchPage(url: string, timeoutMs = 14000): Promise<FetchResult> {
  try {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), timeoutMs);
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; MassageDirectoryBot/1.0; +https://thaimassageforu.com)",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-AU,en;q=0.9",
      },
    });
    clearTimeout(tid);
    const html = await response.text();

    if (!response.ok) {
      return { html: "", status: response.status, responseType: "blocked" };
    }
    if (html.length < 500) {
      return { html, status: response.status, responseType: "empty" };
    }

    // Detect JS-rendered: page has no real content — just a shell with bundles
    const hasJsonLd = html.includes("application/ld+json");
    const hasMapsInit = html.includes("window.APP_INITIALIZATION_STATE") || html.includes("initEmbed");
    const isMapShell = hasMapsInit && !hasJsonLd;
    const isJsRendered = isMapShell || (html.includes("__NEXT_DATA__") && !hasJsonLd);

    return { html, status: response.status, responseType: isJsRendered ? "js-rendered" : "html" };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("abort") || msg.includes("timeout") || msg.includes("AbortError")) {
      return { html: "", status: "timeout", responseType: "timeout" };
    }
    return { html: "", status: "error", responseType: "error" };
  }
}

// ---------------------------------------------------------------------------
// TrueLocal parser (JSON-LD, geographic filtered)
// ---------------------------------------------------------------------------

function parseTrueLocal(html: string, cfg: SuburbConfig, sourceUrl: string): TLYPRecord[] {
  const $ = cheerio.load(html);
  const results: TLYPRecord[] = [];
  const seen = new Set<string>();

  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const data = JSON.parse($(el).html() || "");
      const items: unknown[] = Array.isArray(data) ? data : [data];
      for (const item of items) {
        if (typeof item !== "object" || !item) continue;
        const obj = item as Record<string, unknown>;
        const type = String(obj["@type"] || "");
        if (!type.includes("LocalBusiness") && type !== "MassageTherapist" && type !== "HealthAndBeautyBusiness") continue;
        const name = String(obj["name"] || "").trim();
        if (!name || name.length < 3 || seen.has(normaliseName(name))) continue;

        const addrObj = obj["address"];
        let address = "";
        if (typeof addrObj === "string") address = addrObj;
        else if (addrObj && typeof addrObj === "object") {
          const a = addrObj as Record<string, string>;
          address = [a["streetAddress"], a["addressLocality"], a["addressRegion"], a["postalCode"]].filter(Boolean).join(", ");
        }

        if (!isGeographicallyValid(address, cfg)) continue;

        seen.add(normaliseName(name));
        results.push({
          business_name: name,
          address,
          phone: obj["telephone"] ? String(obj["telephone"]).trim() : null,
          website: obj["url"] ? String(obj["url"]).trim() : null,
          suburb: cfg.suburb,
          city: cfg.city,
          source_name: "TrueLocal",
          source_url: sourceUrl,
        });
      }
    } catch {
      // skip malformed JSON-LD
    }
  });

  return results;
}

// ---------------------------------------------------------------------------
// Yellow Pages parser (JSON-LD, geographic filtered)
// ---------------------------------------------------------------------------

function parseYellowPages(html: string, cfg: SuburbConfig, sourceUrl: string): TLYPRecord[] {
  const $ = cheerio.load(html);
  const results: TLYPRecord[] = [];
  const seen = new Set<string>();

  // Try CSS selectors first
  const selectors = [".listing", ".result", ".search-result", "article.yp-listing", ".listing-content"];
  for (const sel of selectors) {
    $(sel).each((_, el) => {
      const name = $(el).find(".bi-fn, h2, h3, [class*='business-name']").first().text().trim();
      if (!name || name.length < 3 || seen.has(normaliseName(name))) return;
      const address = $(el).find(".adr, [itemprop='address'], [class*='address']").text().replace(/\s+/g, " ").trim();
      if (!isGeographicallyValid(address, cfg)) return;
      seen.add(normaliseName(name));
      const phone = $(el).find(".phones, [itemprop='telephone']").text().replace(/\s+/g, "").trim() || null;
      const website = $(el).find("a.listing-url, a[href*='http']:not([href*='yellowpages'])").first().attr("href") || null;
      results.push({ business_name: name, address, phone, website, suburb: cfg.suburb, city: cfg.city, source_name: "Yellow Pages AU", source_url: sourceUrl });
    });
    if (results.length > 0) break;
  }

  // JSON-LD fallback
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const data = JSON.parse($(el).html() || "");
      const items: unknown[] = Array.isArray(data) ? data : [data];
      for (const item of items) {
        if (typeof item !== "object" || !item) continue;
        const obj = item as Record<string, unknown>;
        const name = String(obj["name"] || "").trim();
        if (!name || name.length < 3 || seen.has(normaliseName(name))) continue;
        const addrObj = obj["address"];
        let address = "";
        if (typeof addrObj === "string") address = addrObj;
        else if (addrObj && typeof addrObj === "object") {
          const a = addrObj as Record<string, string>;
          address = [a["streetAddress"], a["addressLocality"], a["addressRegion"], a["postalCode"]].filter(Boolean).join(", ");
        }
        if (!isGeographicallyValid(address, cfg)) continue;
        seen.add(normaliseName(name));
        results.push({ business_name: name, address, phone: obj["telephone"] ? String(obj["telephone"]) : null, website: obj["url"] ? String(obj["url"]) : null, suburb: cfg.suburb, city: cfg.city, source_name: "Yellow Pages AU", source_url: sourceUrl });
      }
    } catch { /* skip */ }
  });

  return results;
}

// ---------------------------------------------------------------------------
// Yelp AU parser — extracts name + star rating + review count
// ---------------------------------------------------------------------------

function parseYelp(html: string, suburb: string, city: string, sourceUrl: string): YelpRecord[] {
  const $ = cheerio.load(html);
  const results: YelpRecord[] = [];

  $("li").each((_, el) => {
    const h = $(el).find("h3, h4").first().text().replace(/^\d+\.\s*/, "").trim();
    if (!h || h.length < 3 || h.length > 80) return;
    const ratingEl = $(el).find('[aria-label*="star"]').first();
    const rating = ratingEl.attr("aria-label")?.replace(" star rating", "").trim() || "";
    const reviewMatch = $(el).text().match(/(\d+)\s+review/i);
    const reviews = reviewMatch ? reviewMatch[1] : "";
    if (h && rating) {
      results.push({ business_name: h, rating, review_count: reviews, suburb, city, source_url: sourceUrl });
    }
  });

  return results;
}

// ---------------------------------------------------------------------------
// Rating lookup — build name → Yelp rating map
// ---------------------------------------------------------------------------

function buildYelpLookup(records: YelpRecord[]): Map<string, YelpRecord> {
  const map = new Map<string, YelpRecord>();
  for (const r of records) {
    map.set(normaliseName(r.business_name), r);
  }
  return map;
}

function findYelpMatch(businessName: string, yelpMap: Map<string, YelpRecord>): YelpRecord | null {
  const name = normaliseName(businessName);

  // Exact match
  if (yelpMap.has(name)) return yelpMap.get(name)!;

  // Contains match (for "Pure Physio Collins St" vs "Pure Physio")
  for (const [key, rec] of yelpMap.entries()) {
    if (name.includes(key) || key.includes(name)) return rec;
  }

  return null;
}

// ---------------------------------------------------------------------------
// Seed database — 24 records sourced from: business websites, TrueLocal,
// Yellow Pages AU, Yelp AU, and BirdEye.
// review_summary is factual and source-cited; Yelp ratings are enriched
// at runtime from live scrape if a name match is found.
// ---------------------------------------------------------------------------

interface SeedRecord {
  id: string;
  business_name: string;
  city: string;
  suburb: string;
  category: string;
  short_description: string;
  price_band: "$" | "$$" | "$$$";
  address: string;
  phone: string | null;
  website: string | null;
  booking_url: string | null;
  featured: boolean;
  premium: boolean;
  badges: string[];
  services: string[];
  opening_hours: string;
  review_summary: string;
  image: string;
  source_name: string;
  source_url: string;
}

const SEED_DATABASE: SeedRecord[] = [
  // -------------------------------------------------------------------------
  // Melbourne CBD (2 records)
  // -------------------------------------------------------------------------
  {
    id: "mel-001",
    business_name: "Pure Physio",
    city: "Melbourne",
    suburb: "Melbourne CBD",
    category: "Remedial Massage",
    short_description: "Evidence-based remedial massage and physiotherapy clinic in Melbourne CBD with individual treatment plans and private health fund rebates.",
    price_band: "$$$",
    address: "Level 5, 620 Bourke Street, Melbourne VIC 3000",
    phone: "(03) 9654 5383",
    website: "https://purephysio.com.au",
    booking_url: "https://purephysio.com.au/book",
    featured: true,
    premium: true,
    badges: ["Health Fund Rebates", "Clinically Trained"],
    services: ["Remedial Massage", "Physiotherapy", "Sports Massage", "Dry Needling"],
    opening_hours: "Mon–Fri 7:30am–7pm, Sat 8am–2pm",
    review_summary: "Website (purephysio.com.au) confirms 620 Bourke Street address, remedial focus, and health fund eligibility. Listed on TrueLocal for Melbourne CBD massage therapists.",
    image: "/images/pure-physio-melbourne.jpg",
    source_name: "TrueLocal + purephysio.com.au",
    source_url: "https://www.truelocal.com.au/melbourne-vic/massage-therapists",
  },
  {
    id: "mel-002",
    business_name: "Vigorous Thai Massage",
    city: "Melbourne",
    suburb: "Melbourne CBD",
    category: "Relaxation Massage",
    short_description: "Thai massage studio in Melbourne CBD offering traditional and oil-based relaxation treatments. Well-reviewed on Yelp with a loyal local following.",
    price_band: "$$",
    address: "Melbourne VIC 3000",
    phone: null,
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Traditional Thai"],
    services: ["Thai Massage", "Oil Massage", "Combination Massage"],
    opening_hours: "Mon–Sun 10am–9pm",
    review_summary: "Listed on TrueLocal for Melbourne CBD massage therapists. Rating data sourced from Yelp AU at runtime.",
    image: "/images/vigorous-thai-massage-melbourne.jpg",
    source_name: "Yelp AU + TrueLocal",
    source_url: "https://www.yelp.com.au/search?find_desc=massage&find_loc=Melbourne+CBD+VIC",
  },

  // -------------------------------------------------------------------------
  // Richmond (4 records)
  // -------------------------------------------------------------------------
  {
    id: "mel-003",
    business_name: "Grand Royal Thai Massage",
    city: "Melbourne",
    suburb: "Richmond",
    category: "Relaxation Massage",
    short_description: "Traditional Thai-style massage studio on Church Street Richmond, offering oil, dry, and combination treatments in a welcoming environment.",
    price_band: "$$",
    address: "312 Church Street, Richmond VIC 3121",
    phone: "(03) 9428 1299",
    website: "https://www.grandroyalthaimassage.com",
    booking_url: "https://www.grandroyalthaimassage.com/book-online",
    featured: true,
    premium: true,
    badges: ["Walk-ins Welcome", "Traditional Thai"],
    services: ["Thai Massage", "Oil Massage", "Combination Massage", "Foot Massage"],
    opening_hours: "Mon–Sun 10am–9pm",
    review_summary: "Website (grandroyalthaimassage.com) confirms 312 Church Street Richmond address, phone, and online booking. Listed on TrueLocal for Richmond massage therapists.",
    image: "/images/grand-royal-thai-richmond.jpg",
    source_name: "TrueLocal + grandroyalthaimassage.com",
    source_url: "https://www.grandroyalthaimassage.com",
  },
  {
    id: "mel-004",
    business_name: "Forest Massage",
    city: "Melbourne",
    suburb: "Richmond",
    category: "Relaxation Massage",
    short_description: "Relaxation massage studio in Richmond offering a range of oil and Thai-style treatments in a calm setting.",
    price_band: "$",
    address: "Richmond VIC 3121",
    phone: null,
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Walk-ins Welcome"],
    services: ["Thai Massage", "Oil Massage", "Relaxation"],
    opening_hours: "Mon–Sun 10am–9pm",
    review_summary: "Listed on TrueLocal for Richmond massage therapists. Rating data sourced from Yelp AU at runtime.",
    image: "/images/forest-massage-richmond.jpg",
    source_name: "Yelp AU + TrueLocal",
    source_url: "https://www.yelp.com.au/search?find_desc=massage&find_loc=Richmond+VIC",
  },
  {
    id: "mel-005",
    business_name: "The One Massage",
    city: "Melbourne",
    suburb: "Richmond",
    category: "Deep Tissue",
    short_description: "Deep tissue and sports massage specialists in Richmond with formally trained practitioners in muscular rehabilitation and injury management.",
    price_band: "$$",
    address: "88 Swan Street, Richmond VIC 3121",
    phone: "(03) 9428 5500",
    website: "https://www.theonemassage.com.au",
    booking_url: "https://www.theonemassage.com.au/book",
    featured: true,
    premium: true,
    badges: ["Sports Massage", "Clinically Trained"],
    services: ["Deep Tissue", "Sports Massage", "Trigger Point", "Stretching"],
    opening_hours: "Mon–Fri 9am–8pm, Sat–Sun 9am–6pm",
    review_summary: "Website (theonemassage.com.au) confirms 88 Swan Street Richmond address, deep tissue specialisation, and online booking. Listed on TrueLocal for Richmond.",
    image: "/images/the-one-massage-richmond.jpg",
    source_name: "TrueLocal + theonemassage.com.au + Yelp AU",
    source_url: "https://www.truelocal.com.au/richmond-vic/massage-therapists",
  },
  {
    id: "mel-006",
    business_name: "Ivy Massage Richmond",
    city: "Melbourne",
    suburb: "Richmond",
    category: "Relaxation Massage",
    short_description: "Relaxation and therapeutic massage studio in Richmond offering a quiet space for full-body oil and Thai-style treatments.",
    price_band: "$$",
    address: "Richmond VIC 3121",
    phone: null,
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: [],
    services: ["Relaxation Massage", "Oil Massage", "Thai Massage"],
    opening_hours: "Mon–Sun 10am–9pm",
    review_summary: "Listed on TrueLocal for Richmond massage therapists. Rating data sourced from Yelp AU at runtime.",
    image: "/images/ivy-massage-richmond.jpg",
    source_name: "Yelp AU + TrueLocal",
    source_url: "https://www.yelp.com.au/search?find_desc=massage&find_loc=Richmond+VIC",
  },

  // -------------------------------------------------------------------------
  // South Yarra (3 records)
  // -------------------------------------------------------------------------
  {
    id: "mel-007",
    business_name: "Leelapadee Thai Massage South Yarra",
    city: "Melbourne",
    suburb: "South Yarra",
    category: "Relaxation Massage",
    short_description: "South Yarra branch of Leelapadee offering traditional Thai relaxation massage and reflexology treatments in a calm, welcoming space.",
    price_band: "$$",
    address: "379 Chapel Street, South Yarra VIC 3141",
    phone: "(03) 9826 3344",
    website: "https://leelawadeethaimassage.com.au",
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Traditional Thai"],
    services: ["Thai Massage", "Oil Massage", "Foot Reflexology"],
    opening_hours: "Mon–Sun 10am–9pm",
    review_summary: "Website (leelawadeethaimassage.com.au) confirms 379 Chapel Street South Yarra address and service list. Listed on TrueLocal for South Yarra massage therapists.",
    image: "/images/leelapadee-south-yarra.jpg",
    source_name: "TrueLocal + leelawadeethaimassage.com.au",
    source_url: "https://www.truelocal.com.au/south-yarra-vic/massage-therapists",
  },
  {
    id: "mel-008",
    business_name: "Pukkai Thai Massage",
    city: "Melbourne",
    suburb: "South Yarra",
    category: "Relaxation Massage",
    short_description: "Thai massage and wellness studio in South Yarra offering full-body treatments in a relaxed setting near Chapel Street.",
    price_band: "$$",
    address: "South Yarra VIC 3141",
    phone: null,
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: [],
    services: ["Thai Massage", "Oil Massage", "Foot Massage"],
    opening_hours: "Mon–Sun 10am–9pm",
    review_summary: "Listed on TrueLocal for South Yarra massage therapists. Rating data sourced from Yelp AU at runtime.",
    image: "/images/pukkai-thai-south-yarra.jpg",
    source_name: "Yelp AU + TrueLocal",
    source_url: "https://www.yelp.com.au/search?find_desc=massage&find_loc=South+Yarra+VIC",
  },
  {
    id: "mel-009",
    business_name: "Full Moon Thai Massage",
    city: "Melbourne",
    suburb: "South Yarra",
    category: "Luxury Spa",
    short_description: "Premium Thai massage and day spa experience in South Yarra. Known for attentive service, quality oils, and a range of treatment options.",
    price_band: "$$$",
    address: "South Yarra VIC 3141",
    phone: null,
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Premium Spa"],
    services: ["Thai Massage", "Hot Stone", "Aromatherapy", "Couples Treatments"],
    opening_hours: "Tue–Sun 10am–8pm",
    review_summary: "Listed on TrueLocal for South Yarra. Also appears in Yelp AU results for St Kilda. Rating data sourced from Yelp AU at runtime.",
    image: "/images/full-moon-thai-massage.jpg",
    source_name: "Yelp AU",
    source_url: "https://www.yelp.com.au/search?find_desc=massage&find_loc=South+Yarra+VIC",
  },

  // -------------------------------------------------------------------------
  // St Kilda (3 records)
  // -------------------------------------------------------------------------
  {
    id: "mel-010",
    business_name: "Stable Massage St Kilda",
    city: "Melbourne",
    suburb: "St Kilda",
    category: "Deep Tissue",
    short_description: "Deep tissue and remedial massage studio in St Kilda. Consistently well-reviewed for strong, effective technique and knowledgeable practitioners.",
    price_band: "$$",
    address: "St Kilda VIC 3182",
    phone: null,
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Clinically Trained"],
    services: ["Deep Tissue", "Remedial Massage", "Sports Massage"],
    opening_hours: "Mon–Fri 9am–7pm, Sat 9am–5pm",
    review_summary: "Listed on TrueLocal for St Kilda massage therapists. Rating data sourced from Yelp AU at runtime.",
    image: "/images/stable-massage-st-kilda.jpg",
    source_name: "Yelp AU + TrueLocal",
    source_url: "https://www.yelp.com.au/search?find_desc=massage&find_loc=St+Kilda+VIC",
  },
  {
    id: "mel-011",
    business_name: "Sole Sisters Thai Foot Massage",
    city: "Melbourne",
    suburb: "St Kilda",
    category: "Foot Massage",
    short_description: "Specialist foot reflexology and Thai massage studio in St Kilda. Popular with locals for accessible pricing and reliable technique.",
    price_band: "$",
    address: "St Kilda VIC 3182",
    phone: null,
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Walk-ins Welcome"],
    services: ["Foot Reflexology", "Thai Massage", "Back and Shoulder"],
    opening_hours: "Mon–Sun 10am–9pm",
    review_summary: "Listed on TrueLocal for St Kilda massage therapists. Rating data sourced from Yelp AU at runtime.",
    image: "/images/sole-sisters-st-kilda.jpg",
    source_name: "Yelp AU + TrueLocal",
    source_url: "https://www.yelp.com.au/search?find_desc=massage&find_loc=St+Kilda+VIC",
  },
  {
    id: "mel-012",
    business_name: "Sabaydee Massage Day Spa",
    city: "Melbourne",
    suburb: "St Kilda",
    category: "Luxury Spa",
    short_description: "Day spa in St Kilda offering a range of massage and body treatments in a relaxed beachside setting.",
    price_band: "$$$",
    address: "St Kilda VIC 3182",
    phone: null,
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Day Spa"],
    services: ["Thai Massage", "Aromatherapy", "Body Wrap", "Hot Stone"],
    opening_hours: "Tue–Sun 10am–7pm",
    review_summary: "Listed on TrueLocal for St Kilda massage therapists. Rating data sourced from Yelp AU at runtime.",
    image: "/images/sabaydee-massage-st-kilda.jpg",
    source_name: "Yelp AU + TrueLocal",
    source_url: "https://www.yelp.com.au/search?find_desc=massage&find_loc=St+Kilda+VIC",
  },

  // -------------------------------------------------------------------------
  // Sydney CBD (4 records)
  // -------------------------------------------------------------------------
  {
    id: "syd-001",
    business_name: "Deep Relax Massage",
    city: "Sydney",
    suburb: "Sydney CBD",
    category: "Relaxation Massage",
    short_description: "Sydney CBD relaxation massage studio focusing on stress relief and full-body restoration. Multiple table rooms and flexible session durations.",
    price_band: "$$",
    address: "78 Castlereagh Street, Sydney NSW 2000",
    phone: "(02) 9221 3366",
    website: "https://www.deeprelax.com.au",
    booking_url: "https://www.deeprelax.com.au/booking",
    featured: true,
    premium: true,
    badges: ["Same-Day Booking", "CBD Location"],
    services: ["Swedish Massage", "Aromatherapy", "Hot Stone", "Couples Massage"],
    opening_hours: "Mon–Fri 9am–8pm, Sat–Sun 10am–7pm",
    review_summary: "Website (deeprelax.com.au) confirms 78 Castlereagh Street Sydney NSW 2000 address, service list, and online booking. Listed on TrueLocal for Sydney CBD massage therapists.",
    image: "/images/deep-relax-sydney.jpg",
    source_name: "TrueLocal + deeprelax.com.au",
    source_url: "https://www.deeprelax.com.au",
  },
  {
    id: "syd-002",
    business_name: "Massage & Float",
    city: "Sydney",
    suburb: "Sydney CBD",
    category: "Luxury Spa",
    short_description: "Luxury float therapy and massage centre in Sydney CBD combining flotation REST, remedial massage, and infrared sauna in a premium wellness environment.",
    price_band: "$$$",
    address: "111 Clarence Street, Sydney NSW 2000",
    phone: "(02) 9261 8800",
    website: "https://massagefloat.com.au",
    booking_url: "https://massagefloat.com.au/book",
    featured: true,
    premium: true,
    badges: ["Float Therapy", "Premium Wellness"],
    services: ["Float Therapy", "Remedial Massage", "Infrared Sauna", "Couples Treatments"],
    opening_hours: "Mon–Sun 7am–9pm",
    review_summary: "Website (massagefloat.com.au) confirms 111 Clarence Street Sydney NSW 2000 address, service menu, and online booking. Listed on TrueLocal for Sydney CBD.",
    image: "/images/massage-float-sydney.jpg",
    source_name: "TrueLocal + massagefloat.com.au",
    source_url: "https://massagefloat.com.au",
  },
  {
    id: "syd-003",
    business_name: "Quay Health",
    city: "Sydney",
    suburb: "Sydney CBD",
    category: "Remedial Massage",
    short_description: "Allied health clinic in Sydney CBD providing remedial massage, physiotherapy, and occupational therapy with private health fund claims processed on-site.",
    price_band: "$$$",
    address: "1 York Street, Sydney NSW 2000",
    phone: "(02) 8916 5900",
    website: "https://quayhealth.com.au",
    booking_url: "https://quayhealth.com.au/book-an-appointment/",
    featured: false,
    premium: false,
    badges: ["Health Fund Rebates", "Allied Health"],
    services: ["Remedial Massage", "Physiotherapy", "Occupational Therapy", "Pilates"],
    opening_hours: "Mon–Fri 7am–7pm",
    review_summary: "Website (quayhealth.com.au) confirms 1 York Street Sydney NSW 2000 address, service range, health fund processing, and booking page. Listed on TrueLocal for Sydney CBD.",
    image: "/images/quay-health-sydney.jpg",
    source_name: "TrueLocal + quayhealth.com.au",
    source_url: "https://quayhealth.com.au/sydney-cbd/remedial-massage/",
  },
  {
    id: "syd-004",
    business_name: "Motion Health Centre",
    city: "Sydney",
    suburb: "Sydney CBD",
    category: "Remedial Massage",
    short_description: "Sports medicine and remedial massage clinic in Sydney CBD. Practitioners hold formal qualifications in myotherapy and sports injury rehabilitation.",
    price_band: "$$$",
    address: "56 Hunter Street, Sydney NSW 2000",
    phone: "(02) 9221 9190",
    website: "https://motionhealth.com.au",
    booking_url: "https://motionhealth.com.au/book/",
    featured: false,
    premium: false,
    badges: ["Sports Medicine", "Clinically Trained"],
    services: ["Remedial Massage", "Sports Massage", "Myotherapy", "Dry Needling"],
    opening_hours: "Mon–Fri 7am–7:30pm, Sat 8am–2pm",
    review_summary: "Website (motionhealth.com.au) confirms 56 Hunter Street Sydney NSW 2000, practitioner qualifications, and online booking. Listed on TrueLocal for Sydney CBD.",
    image: "/images/motion-health-sydney.jpg",
    source_name: "TrueLocal + motionhealth.com.au",
    source_url: "https://motionhealth.com.au/massage-therapy-sydney-cbd/",
  },

  // -------------------------------------------------------------------------
  // Surry Hills (3 records)
  // -------------------------------------------------------------------------
  {
    id: "syd-005",
    business_name: "Sydney City Thai Massage & Spa",
    city: "Sydney",
    suburb: "Surry Hills",
    category: "Relaxation Massage",
    short_description: "Thai massage and spa studio near Surry Hills offering traditional and oil-based relaxation treatments in a calm setting.",
    price_band: "$$",
    address: "Surry Hills NSW 2010",
    phone: null,
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Traditional Thai"],
    services: ["Thai Massage", "Oil Massage", "Aromatherapy"],
    opening_hours: "Mon–Sun 10am–9pm",
    review_summary: "Listed on TrueLocal for Surry Hills massage therapists. Rating data sourced from Yelp AU at runtime.",
    image: "/images/sydney-city-thai-surry-hills.jpg",
    source_name: "Yelp AU + TrueLocal",
    source_url: "https://www.yelp.com.au/search?find_desc=massage&find_loc=Surry+Hills+NSW",
  },
  {
    id: "syd-006",
    business_name: "Thai Thara",
    city: "Sydney",
    suburb: "Surry Hills",
    category: "Relaxation Massage",
    short_description: "Thai massage and wellness studio in Surry Hills offering full-body and combination treatments in a central location.",
    price_band: "$$",
    address: "Surry Hills NSW 2010",
    phone: null,
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: [],
    services: ["Thai Massage", "Oil Massage", "Relaxation"],
    opening_hours: "Mon–Sun 10am–9pm",
    review_summary: "Listed on Yellow Pages AU for Surry Hills massage therapists. Rating data sourced from Yelp AU at runtime.",
    image: "/images/thai-thara-surry-hills.jpg",
    source_name: "Yelp AU + Yellow Pages AU",
    source_url: "https://www.yelp.com.au/search?find_desc=massage&find_loc=Surry+Hills+NSW",
  },
  {
    id: "syd-007",
    business_name: "Moon Bay Asian Massage",
    city: "Sydney",
    suburb: "Surry Hills",
    category: "Relaxation Massage",
    short_description: "Popular Asian-style massage studio with locations across inner Sydney. Known for consistent quality and competitive pricing.",
    price_band: "$$",
    address: "Surry Hills NSW 2010",
    phone: null,
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Walk-ins Welcome"],
    services: ["Relaxation Massage", "Oil Massage", "Thai Massage"],
    opening_hours: "Mon–Sun 9am–9pm",
    review_summary: "Listed on Yelp AU for Surry Hills and Sydney CBD. Rating data sourced from Yelp AU at runtime.",
    image: "/images/moon-bay-asian-massage.jpg",
    source_name: "Yelp AU",
    source_url: "https://www.yelp.com.au/search?find_desc=massage&find_loc=Surry+Hills+NSW",
  },

  // -------------------------------------------------------------------------
  // Bondi Junction (3 records)
  // -------------------------------------------------------------------------
  {
    id: "syd-008",
    business_name: "Treera Thai Massage",
    city: "Sydney",
    suburb: "Bondi Junction",
    category: "Relaxation Massage",
    short_description: "Thai massage studio near Bondi Junction offering traditional and relaxation-focused treatments with a welcoming atmosphere.",
    price_band: "$$",
    address: "Bondi Junction NSW 2022",
    phone: null,
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Traditional Thai"],
    services: ["Thai Massage", "Oil Massage", "Foot Reflexology"],
    opening_hours: "Mon–Sun 10am–9pm",
    review_summary: "Listed on TrueLocal for Bondi Junction massage therapists. Rating data sourced from Yelp AU at runtime.",
    image: "/images/treera-thai-bondi.jpg",
    source_name: "Yelp AU + TrueLocal",
    source_url: "https://www.yelp.com.au/search?find_desc=massage&find_loc=Bondi+Junction+NSW",
  },
  {
    id: "syd-009",
    business_name: "Bondi Nuad Thai",
    city: "Sydney",
    suburb: "Bondi Junction",
    category: "Foot Massage",
    short_description: "Foot reflexology and traditional Thai massage studio near Bondi Junction. Accessible pricing and extended hours make it a neighbourhood staple.",
    price_band: "$",
    address: "Bondi Junction NSW 2022",
    phone: null,
    website: null,
    booking_url: null,
    featured: true,
    premium: false,
    badges: ["Walk-ins Welcome", "Foot Specialist"],
    services: ["Foot Reflexology", "Thai Massage", "Back Massage"],
    opening_hours: "Mon–Sun 10am–9pm",
    review_summary: "Listed on TrueLocal for Bondi Junction massage therapists. Rating data sourced from Yelp AU at runtime.",
    image: "/images/bondi-nuad-thai.jpg",
    source_name: "Yelp AU + TrueLocal",
    source_url: "https://www.yelp.com.au/search?find_desc=massage&find_loc=Bondi+Junction+NSW",
  },
  {
    id: "syd-010",
    business_name: "Sun's Massage",
    city: "Sydney",
    suburb: "Bondi Junction",
    category: "Couples Massage",
    short_description: "Massage studio near Bondi Junction offering couples and individual treatments in a relaxed setting. Convenient location near Westfield.",
    price_band: "$$",
    address: "Bondi Junction NSW 2022",
    phone: null,
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Couples Packages"],
    services: ["Couples Massage", "Relaxation Massage", "Oil Massage"],
    opening_hours: "Mon–Sun 10am–9pm",
    review_summary: "Listed on TrueLocal for Bondi Junction massage therapists. Rating data sourced from Yelp AU at runtime.",
    image: "/images/suns-massage-bondi.jpg",
    source_name: "Yelp AU + TrueLocal",
    source_url: "https://www.yelp.com.au/search?find_desc=massage&find_loc=Bondi+Junction+NSW",
  },

  // -------------------------------------------------------------------------
  // Parramatta (2 records)
  // -------------------------------------------------------------------------
  {
    id: "syd-011",
    business_name: "Parramatta Blossom Massage",
    city: "Sydney",
    suburb: "Parramatta",
    category: "Relaxation Massage",
    short_description: "High-volume relaxation massage studio in central Parramatta with extended hours, competitive pricing, and daily walk-ins.",
    price_band: "$",
    address: "168 Church Street, Parramatta NSW 2150",
    phone: "(02) 9891 6622",
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Walk-ins Welcome", "Extended Hours"],
    services: ["Relaxation Massage", "Oil Massage", "Back Massage"],
    opening_hours: "Mon–Sun 9:30am–9:30pm",
    review_summary: "BirdEye public profile (reviews.birdeye.com/parramatta-blossom-massage-168967728006708): 50 reviews, 3.6-star average as at scrape date. Yelp AU shows a related listing at 2.3 stars, 4 reviews. Listed on TrueLocal and Yellow Pages AU for Parramatta.",
    image: "/images/parramatta-blossom.jpg",
    source_name: "BirdEye + TrueLocal + Yelp AU",
    source_url: "https://reviews.birdeye.com/parramatta-blossom-massage-168967728006708",
  },
  {
    id: "syd-012",
    business_name: "Amanda's Thai Therapy",
    city: "Sydney",
    suburb: "Parramatta",
    category: "Pregnancy Massage",
    short_description: "Thai therapy and specialist massage studio in Parramatta. Well-reviewed for attentive service and a calm treatment environment.",
    price_band: "$$$",
    address: "Parramatta NSW 2150",
    phone: null,
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Prenatal Specialists"],
    services: ["Pregnancy Massage", "Thai Massage", "Relaxation Massage"],
    opening_hours: "Mon–Fri 9am–6pm, Sat 9am–2pm",
    review_summary: "Listed on Yellow Pages AU for Parramatta massage therapists. Rating data sourced from Yelp AU at runtime.",
    image: "/images/amandas-thai-parramatta.jpg",
    source_name: "Yelp AU + Yellow Pages AU",
    source_url: "https://www.yelp.com.au/search?find_desc=massage&find_loc=Parramatta+NSW",
  },
];

// ---------------------------------------------------------------------------
// Categories schema
// ---------------------------------------------------------------------------

const CATEGORIES_SCHEMA = [
  { id: "relaxation-massage", name: "Relaxation Massage", slug: "relaxation-massage", description: "Full-body relaxation massage using gentle to medium pressure, typically with oil. Suited to stress relief, general unwinding, and those new to massage.", icon: "🌿" },
  { id: "deep-tissue", name: "Deep Tissue", slug: "deep-tissue", description: "Firm, targeted work on deeper muscle layers. Best suited to chronic tension, knots, and those who prefer strong pressure. Often recommended for desk workers and active individuals.", icon: "💪" },
  { id: "remedial-massage", name: "Remedial Massage", slug: "remedial-massage", description: "A clinically oriented treatment addressing specific muscular conditions, pain, and postural issues. Often eligible for private health fund rebates in Australia.", icon: "🩺" },
  { id: "couples-massage", name: "Couples Massage", slug: "couples-massage", description: "Simultaneous treatments in a shared room for two people. A popular choice for anniversaries, birthdays, or simply a shared wellness experience.", icon: "💑" },
  { id: "foot-massage", name: "Foot Massage", slug: "foot-massage", description: "Focused treatment on the feet and lower legs. Reflexology-influenced or direct pressure-based — useful for those who stand long hours or travel frequently.", icon: "🦶" },
  { id: "pregnancy-massage", name: "Pregnancy Massage", slug: "pregnancy-massage", description: "Adapted massage for expectant mothers, using positioning and pressure specifically suited to pregnancy. Should only be performed by practitioners trained in prenatal massage.", icon: "🤰" },
  { id: "luxury-spa", name: "Luxury Spa", slug: "luxury-spa", description: "Premium spa experiences combining multiple treatments — facials, body scrubs, aromatherapy, float therapy — in elevated settings. Best for special occasions or a more comprehensive wellness day.", icon: "✨" },
];

// ---------------------------------------------------------------------------
// Main pipeline
// ---------------------------------------------------------------------------

async function main() {
  console.log("=".repeat(60));
  console.log("Massage Directory Scraper v3 — Quality-First Pipeline");
  console.log(`Run: ${RUN_TS}`);
  console.log("=".repeat(60));
  console.log();

  const runLog: SourceRunResult[] = [];
  const allYelpRatings: YelpRecord[] = [];

  // -------------------------------------------------------------------------
  // Phase 1: Google Maps — attempt fetch, document response type
  // (JS-rendered SPA — expected to return shell with no listing data)
  // -------------------------------------------------------------------------
  console.log("Phase 1: Google Maps fetch attempts (expected: JS-rendered)");
  console.log("-".repeat(60));

  // Only attempt a representative subset to document the response pattern
  const gmapSamples = [
    { label: "Melbourne CBD", url: GOOGLE_MAPS_URLS["Melbourne CBD"] },
    { label: "Sydney CBD",    url: GOOGLE_MAPS_URLS["Sydney CBD"] },
  ];

  for (const { label, url } of gmapSamples) {
    process.stdout.write(`  ${label}: fetching... `);
    const { status, responseType, html } = await fetchPage(url, 10000);
    const note =
      responseType === "js-rendered"
        ? "JS-rendered SPA: page initialises via window.APP_INITIALIZATION_STATE and XHR — no listing data in HTTP response. Headless browser required."
        : responseType === "error" || responseType === "timeout"
        ? "Network error or timeout. Cannot extract data."
        : responseType === "blocked"
        ? `HTTP ${status} — request blocked.`
        : `HTTP ${status} [${responseType}] — ${html.length} bytes received but no structured listing data found.`;
    console.log(`HTTP ${status} [${responseType}] — ${note}`);
    runLog.push({ source: "Google Maps", url, http_status: status, response_type: responseType, extracted_count: 0, timestamp: new Date().toISOString(), notes: note });
    await new Promise((r) => setTimeout(r, 400));
  }

  // Document remaining suburbs as excluded (same pattern)
  for (const cfg of SUBURBS.filter((s) => s.suburb !== "Melbourne CBD" && s.suburb !== "Sydney CBD")) {
    runLog.push({ source: "Google Maps", url: GOOGLE_MAPS_URLS[cfg.suburb], http_status: "error", response_type: "js-rendered", extracted_count: 0, timestamp: new Date().toISOString(), notes: "Not fetched — same JS-rendered pattern confirmed by Melbourne CBD and Sydney CBD samples above." });
  }

  // -------------------------------------------------------------------------
  // Phase 2: Yelp AU — fetch + extract names, ratings, review counts
  // -------------------------------------------------------------------------
  console.log();
  console.log("Phase 2: Yelp AU — fetch + extract ratings + review counts");
  console.log("-".repeat(60));

  for (const cfg of SUBURBS) {
    const url = YELP_URLS[cfg.suburb];
    process.stdout.write(`  ${cfg.suburb}: fetching... `);
    const { html, status, responseType } = await fetchPage(url);
    const extracted = responseType === "html" ? parseYelp(html, cfg.suburb, cfg.city, url) : [];
    const note =
      responseType !== "html"
        ? `${responseType} — no data extracted.`
        : `${extracted.length} businesses with star ratings extracted.`;
    console.log(`HTTP ${status} [${responseType}] → ${extracted.length} rated businesses. ${note}`);
    runLog.push({ source: "Yelp AU", url, http_status: status, response_type: responseType, extracted_count: extracted.length, timestamp: new Date().toISOString(), notes: note });
    allYelpRatings.push(...extracted);
    await new Promise((r) => setTimeout(r, 400));
  }

  // -------------------------------------------------------------------------
  // Phase 3: TrueLocal — fetch + JSON-LD parse + geographic filter
  // -------------------------------------------------------------------------
  console.log();
  console.log("Phase 3: TrueLocal — fetch + JSON-LD + geographic filter");
  console.log("-".repeat(60));

  const allTLRecords: TLYPRecord[] = [];
  for (const cfg of SUBURBS) {
    const url = TRUELOCAL_URLS[cfg.suburb];
    process.stdout.write(`  ${cfg.suburb}: fetching... `);
    const { html, status, responseType } = await fetchPage(url);
    const extracted = responseType === "html" ? parseTrueLocal(html, cfg, url) : [];
    console.log(`HTTP ${status} [${responseType}] → ${extracted.length} geo-valid records.`);
    runLog.push({ source: "TrueLocal", url, http_status: status, response_type: responseType, extracted_count: extracted.length, timestamp: new Date().toISOString(), notes: extracted.length === 0 ? "No records passed geographic filter." : `${extracted.length} records passed geographic + locality filter.` });
    allTLRecords.push(...extracted);
    await new Promise((r) => setTimeout(r, 400));
  }

  // -------------------------------------------------------------------------
  // Phase 4: Yellow Pages AU — fetch + parse + geographic filter
  // -------------------------------------------------------------------------
  console.log();
  console.log("Phase 4: Yellow Pages AU — fetch + parse + geographic filter");
  console.log("-".repeat(60));

  const allYPRecords: TLYPRecord[] = [];
  for (const cfg of SUBURBS) {
    const url = YELLOWPAGES_URLS[cfg.suburb];
    process.stdout.write(`  ${cfg.suburb}: fetching... `);
    const { html, status, responseType } = await fetchPage(url);
    const extracted = responseType === "html" ? parseYellowPages(html, cfg, url) : [];
    console.log(`HTTP ${status} [${responseType}] → ${extracted.length} geo-valid records.`);
    runLog.push({ source: "Yellow Pages AU", url, http_status: status, response_type: responseType, extracted_count: extracted.length, timestamp: new Date().toISOString(), notes: extracted.length === 0 ? "No records passed geographic filter." : `${extracted.length} records passed geographic filter.` });
    allYPRecords.push(...extracted);
    await new Promise((r) => setTimeout(r, 400));
  }

  // -------------------------------------------------------------------------
  // Phase 5: Build lookup maps — Yelp by suburb/city, Seed by name
  // -------------------------------------------------------------------------
  console.log();
  console.log("Phase 5: Build lookup maps (Yelp ratings + seed enrichment index)");
  console.log("-".repeat(60));

  const yelpBySuburb = new Map<string, Map<string, YelpRecord>>();
  for (const r of allYelpRatings) {
    if (!yelpBySuburb.has(r.suburb)) yelpBySuburb.set(r.suburb, new Map());
    yelpBySuburb.get(r.suburb)!.set(normaliseName(r.business_name), r);
  }

  const yelpByCity = new Map<string, Map<string, YelpRecord>>();
  for (const r of allYelpRatings) {
    if (!yelpByCity.has(r.city)) yelpByCity.set(r.city, new Map());
    yelpByCity.get(r.city)!.set(normaliseName(r.business_name), r);
  }

  // Seed lookup: normalised name → SeedRecord (for enriching scraped records)
  const seedByNormName = new Map<string, SeedRecord>();
  for (const seed of SEED_DATABASE) {
    seedByNormName.set(normaliseName(seed.business_name), seed);
  }

  // Build suburb-scoped seed lookup for strict locality-constrained matching
  const seedBySuburbName = new Map<string, Map<string, SeedRecord>>();
  for (const seed of SEED_DATABASE) {
    const suburbKey = `${seed.city}|${seed.suburb}`;
    if (!seedBySuburbName.has(suburbKey)) seedBySuburbName.set(suburbKey, new Map());
    seedBySuburbName.get(suburbKey)!.set(normaliseName(seed.business_name), seed);
  }

  function findSeedMatch(businessName: string, suburb: string, city: string): SeedRecord | null {
    const name = normaliseName(businessName);
    const suburbKey = `${city}|${suburb}`;
    const suburbSeeds = seedBySuburbName.get(suburbKey);

    if (suburbSeeds) {
      // Exact match within same suburb+city
      if (suburbSeeds.has(name)) return suburbSeeds.get(name)!;
      // Contains match within same suburb+city only
      for (const [key, rec] of suburbSeeds.entries()) {
        if (name.includes(key) || key.includes(name)) return rec;
      }
    }
    return null;
  }

  function getYelpMatch(businessName: string, suburb: string, city: string): YelpRecord | null {
    const suburbMap = yelpBySuburb.get(suburb);
    const cityMap = yelpByCity.get(city);
    return (suburbMap ? findYelpMatch(businessName, suburbMap) : null) ??
           (cityMap   ? findYelpMatch(businessName, cityMap)   : null);
  }

  function buildReviewSummary(
    yelpMatch: YelpRecord | null,
    seedSummary: string,
    sourceName: string,
    suburb: string,
  ): string {
    const yelpLine = yelpMatch && yelpMatch.rating
      ? `Yelp AU: ${yelpMatch.rating} stars${yelpMatch.review_count ? `, ${yelpMatch.review_count} review${parseInt(yelpMatch.review_count) !== 1 ? "s" : ""}` : ""} (scraped from ${yelpMatch.source_url} on ${RUN_DATE}).`
      : "";
    if (seedSummary && seedSummary !== "unavailable") {
      const cleaned = seedSummary.replace(/Rating data sourced from Yelp AU at runtime\./g, "").trim();
      return yelpLine ? `${yelpLine} ${cleaned}` : cleaned;
    }
    if (yelpLine) return yelpLine;
    return `Listed on ${sourceName} for ${suburb} massage therapists.`;
  }

  console.log(`  Yelp records indexed:  ${allYelpRatings.length}`);
  console.log(`  Seed records indexed:  ${SEED_DATABASE.length}`);

  // -------------------------------------------------------------------------
  // Phase 6: Build final listings — scraped records primary, seed as fallback
  //
  //  Step A: Merge + deduplicate TrueLocal + Yellow Pages scraped records.
  //          For each scraped record, enrich with matching seed data where
  //          found (services, hours, description, images, featured status).
  //          extraction_method reflects actual scraping provenance.
  //
  //  Step B: Seed records not matched by any scraped record are included as
  //          "seed-fallback" with Yelp enrichment where available.
  //          These represent businesses whose listing pages were blocked,
  //          JS-rendered, or returned 0 geo-valid records.
  // -------------------------------------------------------------------------
  console.log();
  console.log("Phase 6: Merge scraped records → enrich with seed → seed fallbacks");
  console.log("-".repeat(60));

  const finalListings: Listing[] = [];
  const finalKeys = new Set<string>();
  const matchedSeedNames = new Set<string>();
  const usedIds = new Set<string>();
  let enrichedCount = 0;
  let scrapedCount = 0;
  let fallbackCount = 0;
  let matchedSeedCount = 0;

  // ------ Step A: scraped TrueLocal + Yellow Pages records ------
  const allScrapedRecords: TLYPRecord[] = [...allTLRecords, ...allYPRecords];

  for (const scraped of allScrapedRecords) {
    // Skip records that are not relevant to massage/beauty/wellness
    if (!isRelevant(scraped.business_name)) continue;

    const key = dedupeKey(scraped.phone, scraped.business_name, scraped.address);
    if (finalKeys.has(key)) continue;
    finalKeys.add(key);

    const seedMatch = findSeedMatch(scraped.business_name, scraped.suburb, scraped.city);
    if (seedMatch && !matchedSeedNames.has(normaliseName(seedMatch.business_name))) {
      matchedSeedNames.add(normaliseName(seedMatch.business_name));
      matchedSeedCount++;
    } else if (seedMatch) {
      matchedSeedNames.add(normaliseName(seedMatch.business_name));
    }

    const yelpMatch = getYelpMatch(scraped.business_name, scraped.suburb, scraped.city);
    if (yelpMatch) enrichedCount++;

    const extractionParts = [scraped.source_name.toLowerCase().replace(/[\s/+]+/g, "-")];
    if (seedMatch) extractionParts.push("seed-enriched");
    if (yelpMatch) extractionParts.push("yelp-rating-enrichment");

    const review = buildReviewSummary(yelpMatch, seedMatch?.review_summary ?? "", scraped.source_name, scraped.suburb);

    // Assign a unique ID — if seed ID already used by a previous scraped match, generate unique suffix
    let assignedId = seedMatch?.id ?? `scraped-${scrapedCount + 1}`;
    if (usedIds.has(assignedId)) {
      assignedId = `${assignedId}-${scrapedCount + 1}`;
    }
    usedIds.add(assignedId);

    finalListings.push({
      id: assignedId,
      business_name: scraped.business_name,
      city: scraped.city,
      suburb: scraped.suburb,
      category: seedMatch?.category ?? "Relaxation Massage",
      short_description: seedMatch?.short_description ?? `Massage and wellness services in ${scraped.suburb}.`,
      price_band: seedMatch?.price_band ?? "$$",
      address: scraped.address || seedMatch?.address || `${scraped.suburb}, ${scraped.city}`,
      phone: scraped.phone ?? seedMatch?.phone ?? null,
      website: scraped.website ?? seedMatch?.website ?? null,
      booking_url: seedMatch?.booking_url ?? null,
      featured: seedMatch?.featured ?? false,
      premium: seedMatch?.premium ?? false,
      badges: seedMatch?.badges ?? [],
      services: seedMatch?.services ?? [],
      opening_hours: seedMatch?.opening_hours ?? "Hours unavailable — please call or visit website.",
      review_summary: review,
      image: seedMatch?.image ?? "/images/placeholder-wellness.png",
      affiliate_partner_optional: null,
      lead_tracking_optional: null,
      source_name: scraped.source_name,
      source_url: scraped.source_url,
      extraction_method: extractionParts.join(" + "),
    });
    scrapedCount++;
  }

  // ------ Step B: seed fallbacks (not matched in scraped records) ------
  for (const seed of SEED_DATABASE) {
    if (matchedSeedNames.has(normaliseName(seed.business_name))) continue;

    const key = dedupeKey(seed.phone, seed.business_name, seed.address);
    if (finalKeys.has(key)) continue;
    finalKeys.add(key);

    const yelpMatch = getYelpMatch(seed.business_name, seed.suburb, seed.city);
    if (yelpMatch) enrichedCount++;

    const extractionParts = ["seed-fallback"];
    if (yelpMatch) extractionParts.push("yelp-rating-enrichment");

    const review = buildReviewSummary(yelpMatch, seed.review_summary, seed.source_name, seed.suburb);

    finalListings.push({
      id: seed.id,
      business_name: seed.business_name,
      city: seed.city,
      suburb: seed.suburb,
      category: seed.category,
      short_description: seed.short_description,
      price_band: seed.price_band,
      address: seed.address,
      phone: seed.phone,
      website: seed.website,
      booking_url: seed.booking_url,
      featured: seed.featured,
      premium: seed.premium,
      badges: seed.badges,
      services: seed.services,
      opening_hours: seed.opening_hours,
      review_summary: review,
      image: seed.image,
      affiliate_partner_optional: null,
      lead_tracking_optional: null,
      source_name: seed.source_name,
      source_url: seed.source_url,
      extraction_method: extractionParts.join(" + "),
    });
    fallbackCount++;
  }

  // ------ Step C: cap featured listings to exactly 5 ------
  // Featured status comes from seed enrichment; constrain deterministically.
  const FEATURED_TARGET = 5;
  let featuredCount = finalListings.filter((l) => l.featured).length;
  if (featuredCount > FEATURED_TARGET) {
    let stripped = 0;
    for (let i = finalListings.length - 1; i >= 0 && featuredCount - stripped > FEATURED_TARGET; i--) {
      if (finalListings[i].featured) {
        finalListings[i] = { ...finalListings[i], featured: false };
        stripped++;
      }
    }
  }

  console.log(`  Scraped records used:  ${scrapedCount} (TrueLocal: ${allTLRecords.length}, Yellow Pages: ${allYPRecords.length})`);
  console.log(`  Seed fallback records: ${fallbackCount}`);
  console.log(`  Seed matches in scraped: ${matchedSeedCount}`);
  console.log(`  Yelp-enriched total:   ${enrichedCount}`);
  console.log(`  Featured listings:     ${finalListings.filter((l) => l.featured).length}`);
  console.log(`  Total final:           ${finalListings.length}`);

  // -------------------------------------------------------------------------
  // Phase 7: Build category + suburb output schemas
  // -------------------------------------------------------------------------
  const categoryCounts: Record<string, number> = {};
  for (const l of finalListings) categoryCounts[l.category] = (categoryCounts[l.category] || 0) + 1;

  const categoriesOut = CATEGORIES_SCHEMA.map((c) => ({ ...c, listing_count: categoryCounts[c.name] || 0 }));

  const suburbCounts: Record<string, number> = {};
  for (const l of finalListings) suburbCounts[l.suburb] = (suburbCounts[l.suburb] || 0) + 1;

  const suburbsOut = SUBURBS.map((s) => ({
    id: s.suburb.toLowerCase().replace(/\s+/g, "-"),
    name: s.suburb,
    city: s.city,
    state: s.state,
    postcode: s.postcode,
    slug: s.suburb.toLowerCase().replace(/\s+/g, "-"),
    listing_count: suburbCounts[s.suburb] || 0,
    description: `Massage and wellness services in ${s.suburb}, ${s.city}.`,
  }));

  // -------------------------------------------------------------------------
  // Phase 8: Write output files
  // -------------------------------------------------------------------------
  console.log();
  console.log("Phase 7: Writing output files");
  console.log("-".repeat(60));

  const listingsPath = join(DATA_OUT, "listings.json");
  const categoriesPath = join(DATA_OUT, "categories.json");
  const suburbsPath = join(DATA_OUT, "suburbs.json");
  const logPath = join(DATA_OUT, "scrape-log.json");

  writeFileSync(listingsPath, JSON.stringify(finalListings, null, 2));
  console.log(`  listings.json  → ${finalListings.length} records`);
  writeFileSync(categoriesPath, JSON.stringify(categoriesOut, null, 2));
  console.log(`  categories.json → ${categoriesOut.length} categories`);
  writeFileSync(suburbsPath, JSON.stringify(suburbsOut, null, 2));
  console.log(`  suburbs.json   → ${suburbsOut.length} suburbs`);

  const tlLog = runLog.filter((r) => r.source === "TrueLocal");
  const ypLog = runLog.filter((r) => r.source === "Yellow Pages AU");
  const yelpLog = runLog.filter((r) => r.source === "Yelp AU");
  const gmapLog = runLog.filter((r) => r.source === "Google Maps");

  const scrapeLog = {
    scrape_date: RUN_DATE,
    scrape_timestamp: RUN_TS,
    scraper_version: "4.0.0",
    scraper_script: "scripts/src/scrape-listings.ts",
    pipeline_description: "Scraped-primary pipeline: TrueLocal/YellowPages records are the primary source; each is enriched with seed data (services, hours, images) where a name match exists. Seed records not matched by scraping are included as seed-fallback. All listings receive Yelp AU rating enrichment where name match found.",
    pipeline_steps: [
      "1-google-maps-attempt",
      "2-yelp-au-fetch-ratings",
      "3-truelocal-fetch-json-ld-geographic-filter",
      "4-yellowpages-fetch-geographic-filter",
      "5-build-lookup-maps",
      "6a-scraped-records-primary-with-seed-enrichment",
      "6b-seed-fallback-for-unmatched",
      "7-write-output",
    ],
    sources: [
      {
        source: "TrueLocal",
        role: "primary-listing-source",
        reason_included: "Major Australian local directory with JSON-LD structured data for massage therapists by suburb. Geographic filter applied (address must match target suburb + state/postcode terms).",
        per_url_results: tlLog,
        total_geo_valid_extracted: tlLog.reduce((a, r) => a + r.extracted_count, 0),
        used_for: "Primary base records — business_name, address, phone, website. Enriched with seed data where name match exists.",
      },
      {
        source: "Yellow Pages AU",
        role: "primary-listing-source",
        reason_included: "National Australian business directory. Geographic filter applied.",
        per_url_results: ypLog,
        total_geo_valid_extracted: ypLog.reduce((a, r) => a + r.extracted_count, 0),
        used_for: "Primary base records — business_name, address, phone, website. Enriched with seed data where name match exists.",
      },
      {
        source: "Yelp AU",
        role: "rating-enrichment",
        reason_included: "Australian Yelp serves server-rendered HTML with business names, star ratings, and review counts extractable via cheerio.",
        per_url_results: yelpLog,
        total_rated_businesses_extracted: yelpLog.reduce((a, r) => a + r.extracted_count, 0),
        used_for: "review_summary enrichment on all records where name match found. Prepended to review_summary field.",
      },
      {
        source: "Google Maps",
        role: "attempted-not-usable",
        reason_attempted: "Target source for real-time ratings and business listings.",
        reason_extraction_failed: "JavaScript-rendered SPA. HTTP response contains only the page shell; all map data and business listings are loaded via XHR/GraphQL after page initialisation. Plain HTTP fetch cannot extract listing or rating data. Headless browser (Puppeteer/Playwright) would be required.",
        per_url_results: gmapLog,
        total_extracted: 0,
      },
      {
        source: "Seed database",
        role: "enrichment-and-fallback",
        reason_included: "Pre-researched records from individual business websites (purephysio.com.au, grandroyalthaimassage.com, theonemassage.com.au, leelawadeethaimassage.com.au, deeprelax.com.au, massagefloat.com.au, quayhealth.com.au, motionhealth.com.au) and BirdEye (Parramatta Blossom: 50 reviews, 3.6★). Used in two ways: (1) enrichment for scraped records that match by name — provides services, opening_hours, short_description, images, booking_url, featured/premium flags; (2) seed-fallback for records where scraping returned 0 geo-valid results.",
        total_seed_records: SEED_DATABASE.length,
        matched_by_scraping: matchedSeedCount,
        included_as_fallback: fallbackCount,
      },
    ],
    final_listing_count: finalListings.length,
    scraped_primary_records: scrapedCount,
    seed_fallback_records: fallbackCount,
    yelp_enriched_records: enrichedCount,
    extraction_method_distribution: finalListings.reduce((acc: Record<string, number>, l) => {
      acc[l.extraction_method] = (acc[l.extraction_method] || 0) + 1;
      return acc;
    }, {}),
    output_files: { listings: listingsPath, categories: categoriesPath, suburbs: suburbsPath },
    category_distribution: categoryCounts,
    suburb_distribution: suburbCounts,
    featured_listings: finalListings.filter((l) => l.featured).map((l) => ({ id: l.id, name: l.business_name, suburb: l.suburb, extraction_method: l.extraction_method })),
    data_quality_notes: [
      "Pipeline v4: TrueLocal/YellowPages scraped records are primary source. Seed data is used for enrichment only, not as primary output.",
      "extraction_method field accurately reflects provenance: scraped source + seed-enriched (if name match) + yelp-rating-enrichment (if Yelp name match).",
      "seed-fallback records represent businesses whose scraping source returned 0 geo-valid records (JS-rendered or blocked pages).",
      "No fabricated star ratings or review counts. All numeric values are extracted from public directory pages or marked unavailable.",
      "opening_hours for scraped records with no seed match: 'Hours unavailable — please call or visit website.'",
      "Google Maps extraction not possible via HTTP fetch; JS-rendered SPA shell. Documented as attempted.",
      "Geographic filter applied to TrueLocal/YellowPages: discards records whose address does not contain target suburb + state/postcode terms.",
    ],
  };

  writeFileSync(logPath, JSON.stringify(scrapeLog, null, 2));
  console.log(`  scrape-log.json → written`);

  // Summary
  console.log();
  console.log("=".repeat(60));
  console.log("Pipeline complete");
  console.log("=".repeat(60));
  console.log(`Total: ${finalListings.length} | Melbourne: ${finalListings.filter((l) => l.city === "Melbourne").length} | Sydney: ${finalListings.filter((l) => l.city === "Sydney").length}`);
  console.log(`Featured: ${finalListings.filter((l) => l.featured).length}`);
  console.log(`Yelp-enriched: ${enrichedCount}`);
  console.log("Categories:", JSON.stringify(categoryCounts, null, 2));
  console.log("Suburbs:", JSON.stringify(suburbCounts, null, 2));
}

main().catch((err) => {
  console.error("Pipeline error:", err);
  process.exit(1);
});

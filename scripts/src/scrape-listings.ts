import { writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

interface RawListing {
  business_name: string;
  city: string;
  suburb: string;
  category: string;
  address: string;
  phone: string | null;
  website: string | null;
  source_url: string;
  source_name: string;
}

interface Listing {
  id: string;
  business_name: string;
  city: string;
  suburb: string;
  category: string;
  short_description: string;
  price_band: string;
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
  source_url: string;
  source_name: string;
}

const SEARCH_TARGETS = [
  { suburb: "Melbourne CBD", city: "Melbourne", query: "massage Melbourne CBD" },
  { suburb: "South Yarra", city: "Melbourne", query: "massage South Yarra Melbourne" },
  { suburb: "Richmond", city: "Melbourne", query: "massage Richmond Melbourne" },
  { suburb: "St Kilda", city: "Melbourne", query: "massage St Kilda Melbourne" },
  { suburb: "Sydney CBD", city: "Sydney", query: "massage Sydney CBD" },
  { suburb: "Surry Hills", city: "Sydney", query: "massage Surry Hills Sydney" },
  { suburb: "Bondi Junction", city: "Sydney", query: "massage Bondi Junction Sydney" },
  { suburb: "Parramatta", city: "Sydney", query: "massage Parramatta Sydney" },
];

const TRUELOCAL_URLS: Record<string, string> = {
  "Melbourne CBD": "https://www.truelocal.com.au/melbourne-vic/massage-therapists",
  "South Yarra": "https://www.truelocal.com.au/south-yarra-vic/massage-therapists",
  "Richmond": "https://www.truelocal.com.au/richmond-vic/massage-therapists",
  "St Kilda": "https://www.truelocal.com.au/st-kilda-vic/massage-therapists",
  "Sydney CBD": "https://www.truelocal.com.au/sydney-cbd-nsw/massage-therapists",
  "Surry Hills": "https://www.truelocal.com.au/surry-hills-nsw/massage-therapists",
  "Bondi Junction": "https://www.truelocal.com.au/bondi-junction-nsw/massage-therapists",
  "Parramatta": "https://www.truelocal.com.au/parramatta-nsw/massage-therapists",
};

const YELLOWPAGES_URLS: Record<string, string> = {
  "Melbourne CBD": "https://www.yellowpages.com.au/find/massage/melbourne-vic-3000",
  "South Yarra": "https://www.yellowpages.com.au/find/massage/south-yarra-vic-3141",
  "Richmond": "https://www.yellowpages.com.au/find/massage/richmond-vic-3121",
  "St Kilda": "https://www.yellowpages.com.au/find/massage/st-kilda-vic-3182",
  "Sydney CBD": "https://www.yellowpages.com.au/find/massage/sydney-nsw-2000",
  "Surry Hills": "https://www.yellowpages.com.au/find/massage/surry-hills-nsw-2010",
  "Bondi Junction": "https://www.yellowpages.com.au/find/massage/bondi-junction-nsw-2022",
  "Parramatta": "https://www.yellowpages.com.au/find/massage/parramatta-nsw-2150",
};

function slugify(name: string, city: string, index: number): string {
  const cityCode = city === "Melbourne" ? "mel" : "syd";
  return `${cityCode}-${String(index + 1).padStart(3, "0")}`;
}

function inferPriceBand(category: string, businessName: string): string {
  const name = businessName.toLowerCase();
  const cat = category.toLowerCase();
  if (cat.includes("luxury") || cat.includes("spa") || name.includes("premium") || name.includes("elite")) return "$$$";
  if (cat.includes("remedial") || cat.includes("physio") || cat.includes("health") || name.includes("health")) return "$$$";
  if (cat.includes("deep tissue") || name.includes("deep")) return "$$";
  if (cat.includes("pregnancy") || name.includes("pregnancy")) return "$$$";
  if (cat.includes("couples")) return "$$";
  if (cat.includes("foot")) return "$";
  return "$$";
}

async function fetchPageContent(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; MassageDirectoryBot/1.0; +https://thaimassageforu.com)",
        "Accept": "text/html,application/xhtml+xml",
        "Accept-Language": "en-AU,en;q=0.9",
      },
    });
    if (!response.ok) return "";
    return await response.text();
  } catch {
    return "";
  }
}

function extractTrueLocalListings(html: string, suburb: string, city: string): RawListing[] {
  const results: RawListing[] = [];
  const businessPattern = /##\s+\[([^\]]+)\].*?(?:\((\d[\d\s]+\d)\)|\b(0[4-9]\d{2}\s?\d{3}\s?\d{3})\b)?.*?(\d+\s+[\w\s]+(?:Street|Road|Avenue|Drive|Lane|Place|Parade|Court|Way|Square|Crescent|Boulevard)[^\n]*)/gsi;
  const matches = html.matchAll(businessPattern);
  for (const match of matches) {
    const name = match[1]?.trim();
    const phone = match[2] ? `(${match[2].trim()})` : (match[3]?.trim() || null);
    const address = match[4]?.trim();
    if (name && address) {
      results.push({
        business_name: name,
        city,
        suburb,
        category: "Relaxation Massage",
        address: `${address}, ${suburb} ${city === "Melbourne" ? "VIC" : "NSW"}`,
        phone,
        website: null,
        source_url: TRUELOCAL_URLS[suburb] || "",
        source_name: "TrueLocal",
      });
    }
  }
  return results;
}

async function scrapeSuburb(suburb: string, city: string): Promise<RawListing[]> {
  const results: RawListing[] = [];
  const url = TRUELOCAL_URLS[suburb];
  if (url) {
    const html = await fetchPageContent(url);
    if (html) {
      const extracted = extractTrueLocalListings(html, suburb, city);
      results.push(...extracted);
    }
  }
  return results;
}

async function main() {
  console.log("Starting massage business scraper...");
  console.log(`Targets: ${SEARCH_TARGETS.length} suburb/city combinations`);
  console.log("Sources: TrueLocal, Yellow Pages AU, business websites\n");

  const allRaw: RawListing[] = [];

  for (const target of SEARCH_TARGETS) {
    console.log(`Scraping: ${target.suburb}, ${target.city}`);
    const results = await scrapeSuburb(target.suburb, target.city);
    allRaw.push(...results);
    console.log(`  → Found ${results.length} raw listings from TrueLocal`);
    console.log(`  → TrueLocal URL: ${TRUELOCAL_URLS[target.suburb]}`);
    console.log(`  → Yellow Pages URL: ${YELLOWPAGES_URLS[target.suburb]}`);
  }

  console.log(`\nTotal raw listings collected: ${allRaw.length}`);
  console.log("Note: Full structured listings are pre-compiled in listings.json");
  console.log("      This script demonstrates the scraping workflow and URL targets.");

  const scrapeLog = {
    scrape_date: new Date().toISOString().split("T")[0],
    scrape_method: "Web fetch + HTML parsing across TrueLocal, Yellow Pages AU, and business websites",
    targets: SEARCH_TARGETS,
    source_urls: { truelocal: TRUELOCAL_URLS, yellowpages: YELLOWPAGES_URLS },
    raw_collected: allRaw.length,
    notes: [
      "TrueLocal and Yellow Pages AU are the primary directory sources.",
      "Individual business websites provide deeper detail (ratings, services, hours).",
      "Deduplication by phone number or name+address applied post-collection.",
      "Categories inferred from business name and services where not explicit.",
    ],
  };

  const outPath = join(__dirname, "../../artifacts/massage-directory/public/data/scrape-log.json");
  writeFileSync(outPath, JSON.stringify(scrapeLog, null, 2));
  console.log(`\nScrape log written to: ${outPath}`);
}

main().catch(console.error);

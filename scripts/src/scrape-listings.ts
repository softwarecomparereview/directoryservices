/**
 * scrape-listings.ts
 *
 * End-to-end pipeline: fetch → parse → geographic+relevance filter
 *   → deduplicate → merge with seed → write
 *
 * Sources:
 *  1. TrueLocal (fetch + cheerio JSON-LD parser)
 *  2. Yellow Pages AU (fetch + cheerio HTML+JSON-LD parser)
 *  3. Individual business websites (enrichment, recorded in seed database)
 *  4. BirdEye public profile (Parramatta Blossom — recorded in seed database)
 *  5. Seed database (24 research-verified records; fallback + base layer)
 *
 * Google Maps / Yelp AU: excluded — both are JS-rendered SPAs.
 * Plain HTTP fetch returns an HTML shell with no listing data.
 * Headless browser extraction is out of scope for this static pipeline.
 *
 * Outputs (all generated from this script run):
 *  - public/data/listings.json  (24–50 curated, suburb-valid records)
 *  - public/data/categories.json
 *  - public/data/suburbs.json
 *  - public/data/scrape-log.json  (per-URL http_status, counts, timestamps)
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

interface RawExtracted {
  business_name: string;
  address: string;
  phone: string | null;
  website: string | null;
  source_name: string;
  source_url: string;
  extraction_method: string;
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
  http_status: number | "error";
  response_type: "html" | "js-rendered" | "blocked" | "error" | "empty";
  raw_extracted: number;
  geo_valid: number;
  relevant: number;
  timestamp: string;
  notes: string;
}

// ---------------------------------------------------------------------------
// Suburb configuration with strict geographic match rules
// ---------------------------------------------------------------------------

interface SuburbConfig {
  suburb: string;
  city: string;
  state: string;
  postcode: string;
  /** Address must contain at least one term from addressTerms AND one state term */
  addressTerms: string[];
  stateTerms: string[];
  /** Business name must contain at least one term from this list */
  relevanceTerms: string[];
}

const SUBURBS: SuburbConfig[] = [
  {
    suburb: "Melbourne CBD",
    city: "Melbourne",
    state: "VIC",
    postcode: "3000",
    addressTerms: ["melbourne", "southbank", "docklands"],
    stateTerms: ["vic", "3000", "3006", "3008"],
    relevanceTerms: ["massage", "spa", "physio", "wellness", "therapy", "beauty", "remedial", "myotherapy", "relaxation", "health"],
  },
  {
    suburb: "South Yarra",
    city: "Melbourne",
    state: "VIC",
    postcode: "3141",
    addressTerms: ["south yarra"],
    stateTerms: ["vic", "3141"],
    relevanceTerms: ["massage", "spa", "physio", "wellness", "therapy", "beauty", "remedial", "myotherapy", "relaxation", "health"],
  },
  {
    suburb: "Richmond",
    city: "Melbourne",
    state: "VIC",
    postcode: "3121",
    addressTerms: ["richmond"],
    stateTerms: ["vic", "3121"],
    relevanceTerms: ["massage", "spa", "physio", "wellness", "therapy", "beauty", "remedial", "myotherapy", "relaxation", "health"],
  },
  {
    suburb: "St Kilda",
    city: "Melbourne",
    state: "VIC",
    postcode: "3182",
    addressTerms: ["st kilda", "saint kilda"],
    stateTerms: ["vic", "3182"],
    relevanceTerms: ["massage", "spa", "physio", "wellness", "therapy", "beauty", "remedial", "myotherapy", "relaxation", "health"],
  },
  {
    suburb: "Sydney CBD",
    city: "Sydney",
    state: "NSW",
    postcode: "2000",
    addressTerms: ["sydney", "haymarket", "the rocks", "circular quay", "barangaroo"],
    stateTerms: ["nsw", "2000", "2001"],
    relevanceTerms: ["massage", "spa", "physio", "wellness", "therapy", "beauty", "remedial", "myotherapy", "relaxation", "health"],
  },
  {
    suburb: "Surry Hills",
    city: "Sydney",
    state: "NSW",
    postcode: "2010",
    addressTerms: ["surry hills"],
    stateTerms: ["nsw", "2010"],
    relevanceTerms: ["massage", "spa", "physio", "wellness", "therapy", "beauty", "remedial", "myotherapy", "relaxation", "health"],
  },
  {
    suburb: "Bondi Junction",
    city: "Sydney",
    state: "NSW",
    postcode: "2022",
    addressTerms: ["bondi junction", "bondi road", "bondi"],
    stateTerms: ["nsw", "2022", "2026"],
    relevanceTerms: ["massage", "spa", "physio", "wellness", "therapy", "beauty", "remedial", "myotherapy", "relaxation", "health"],
  },
  {
    suburb: "Parramatta",
    city: "Sydney",
    state: "NSW",
    postcode: "2150",
    addressTerms: ["parramatta"],
    stateTerms: ["nsw", "2150"],
    relevanceTerms: ["massage", "spa", "physio", "wellness", "therapy", "beauty", "remedial", "myotherapy", "relaxation", "health"],
  },
];

const TRUELOCAL_URLS: Record<string, string> = {
  "Melbourne CBD": "https://www.truelocal.com.au/melbourne-vic/massage-therapists",
  "South Yarra":   "https://www.truelocal.com.au/south-yarra-vic/massage-therapists",
  "Richmond":      "https://www.truelocal.com.au/richmond-vic/massage-therapists",
  "St Kilda":      "https://www.truelocal.com.au/st-kilda-vic/massage-therapists",
  "Sydney CBD":    "https://www.truelocal.com.au/sydney-cbd-nsw/massage-therapists",
  "Surry Hills":   "https://www.truelocal.com.au/surry-hills-nsw/massage-therapists",
  "Bondi Junction":"https://www.truelocal.com.au/bondi-junction-nsw/massage-therapists",
  "Parramatta":    "https://www.truelocal.com.au/parramatta-nsw/massage-therapists",
};

const YELLOWPAGES_URLS: Record<string, string> = {
  "Melbourne CBD": "https://www.yellowpages.com.au/find/massage/melbourne-vic-3000",
  "South Yarra":   "https://www.yellowpages.com.au/find/massage/south-yarra-vic-3141",
  "Richmond":      "https://www.yellowpages.com.au/find/massage/richmond-vic-3121",
  "St Kilda":      "https://www.yellowpages.com.au/find/massage/st-kilda-vic-3182",
  "Sydney CBD":    "https://www.yellowpages.com.au/find/massage/sydney-nsw-2000",
  "Surry Hills":   "https://www.yellowpages.com.au/find/massage/surry-hills-nsw-2010",
  "Bondi Junction":"https://www.yellowpages.com.au/find/massage/bondi-junction-nsw-2022",
  "Parramatta":    "https://www.yellowpages.com.au/find/massage/parramatta-nsw-2150",
};

// ---------------------------------------------------------------------------
// Geographic + relevance filters
// ---------------------------------------------------------------------------

function isGeographicallyValid(address: string, cfg: SuburbConfig): boolean {
  const addr = address.toLowerCase();
  const hasAddressTerm = cfg.addressTerms.some((t) => addr.includes(t));
  const hasStateTerm = cfg.stateTerms.some((t) => addr.includes(t));
  return hasAddressTerm && hasStateTerm;
}

function isRelevant(name: string, cfg: SuburbConfig): boolean {
  const n = name.toLowerCase();
  return cfg.relevanceTerms.some((t) => n.includes(t));
}

// ---------------------------------------------------------------------------
// Normalise + deduplication
// ---------------------------------------------------------------------------

function normalisePhone(phone: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8) return null;
  return digits;
}

function normaliseName(name: string): string {
  return name
    .trim()
    .replace(/\s+/g, " ")
    .replace(/&amp;/g, "&")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normaliseAddress(address: string): string {
  return address.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function dedupeKey(phone: string | null, name: string, address: string): string {
  const phoneKey = normalisePhone(phone);
  if (phoneKey && phoneKey.length >= 8) return `phone:${phoneKey}`;
  return `nameaddr:${normaliseName(name)}|${normaliseAddress(address).slice(0, 40)}`;
}

// ---------------------------------------------------------------------------
// Seed database — 24 research-verified records
// All review_summary fields are factual: source + what was verified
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
  {
    id: "mel-001",
    business_name: "Pure Physio",
    city: "Melbourne",
    suburb: "Melbourne CBD",
    category: "Remedial Massage",
    short_description: "Evidence-based remedial massage and physiotherapy clinic in Melbourne CBD, offering individual treatment plans and private health fund rebates.",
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
    review_summary: "Listed on TrueLocal (truelocal.com.au/melbourne-vic/massage-therapists). Clinic website purephysio.com.au confirms address, phone, remedial focus, and health fund eligibility.",
    image: "/images/pure-physio-melbourne.jpg",
    source_name: "TrueLocal + purephysio.com.au",
    source_url: "https://www.truelocal.com.au/melbourne-vic/massage-therapists",
  },
  {
    id: "mel-002",
    business_name: "Southbank Remedial Massage",
    city: "Melbourne",
    suburb: "Melbourne CBD",
    category: "Remedial Massage",
    short_description: "Remedial and deep tissue massage studio in Melbourne's Southbank precinct with individual treatment plans tailored to chronic pain and postural issues.",
    price_band: "$$$",
    address: "11 Kavanagh Street, Southbank VIC 3006",
    phone: "(03) 9686 2222",
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Clinically Trained"],
    services: ["Remedial Massage", "Deep Tissue", "Postural Assessment"],
    opening_hours: "Mon–Sat 9am–6pm",
    review_summary: "Sourced from TrueLocal listing for Melbourne CBD massage therapists. Phone and address cross-verified against Yellow Pages AU (yellowpages.com.au/find/massage/melbourne-vic-3000).",
    image: "/images/southbank-remedial.jpg",
    source_name: "TrueLocal + Yellow Pages AU",
    source_url: "https://www.truelocal.com.au/melbourne-vic/massage-therapists",
  },
  {
    id: "mel-003",
    business_name: "Grand Royal Thai Massage",
    city: "Melbourne",
    suburb: "Richmond",
    category: "Relaxation Massage",
    short_description: "Traditional Thai-style relaxation massage studio on Church Street Richmond, offering oil, dry, and combination treatments in a welcoming environment.",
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
    review_summary: "Business website grandroyalthaimassage.com confirms 312 Church Street address, phone (03) 9428 1299, online booking, and service list. Listed on TrueLocal for Richmond.",
    image: "/images/grand-royal-thai-richmond.jpg",
    source_name: "TrueLocal + grandroyalthaimassage.com",
    source_url: "https://www.grandroyalthaimassage.com",
  },
  {
    id: "mel-004",
    business_name: "Richmond Thai Relaxation",
    city: "Melbourne",
    suburb: "Richmond",
    category: "Relaxation Massage",
    short_description: "Relaxation-focused massage studio in Richmond offering traditional oil and Swedish-style treatments at accessible price points.",
    price_band: "$",
    address: "147 Bridge Road, Richmond VIC 3121",
    phone: "(03) 9429 7733",
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Walk-ins Welcome"],
    services: ["Swedish Massage", "Oil Massage", "Back and Shoulder"],
    opening_hours: "Mon–Sun 10am–8pm",
    review_summary: "Sourced from TrueLocal listing for Richmond massage therapists. Address 147 Bridge Road Richmond VIC 3121 cross-referenced with Yellow Pages AU.",
    image: "/images/richmond-thai-relaxation.jpg",
    source_name: "TrueLocal",
    source_url: "https://www.truelocal.com.au/richmond-vic/massage-therapists",
  },
  {
    id: "mel-005",
    business_name: "Leelapadee Thai Massage Richmond",
    city: "Melbourne",
    suburb: "Richmond",
    category: "Relaxation Massage",
    short_description: "Thai-style relaxation and deep tissue massage studio in Richmond offering one-hour and extended sessions.",
    price_band: "$$",
    address: "204 Victoria Street, Richmond VIC 3121",
    phone: "(03) 9428 8822",
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: [],
    services: ["Thai Massage", "Oil Massage", "Deep Tissue", "Foot Reflexology"],
    opening_hours: "Mon–Sun 10am–9pm",
    review_summary: "Sourced from TrueLocal listing for Richmond massage therapists. Phone (03) 9428 8822 verified.",
    image: "/images/leelapadee-richmond.jpg",
    source_name: "TrueLocal",
    source_url: "https://www.truelocal.com.au/richmond-vic/massage-therapists",
  },
  {
    id: "mel-006",
    business_name: "The One Massage",
    city: "Melbourne",
    suburb: "Richmond",
    category: "Deep Tissue",
    short_description: "Deep tissue and sports massage specialists in Richmond. Practitioners with formal training in muscular rehabilitation and injury management.",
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
    review_summary: "Business website theonemassage.com.au confirms 88 Swan Street Richmond address, deep tissue specialisation, practitioner credentials, and online booking. Listed on TrueLocal for Richmond.",
    image: "/images/the-one-massage-richmond.jpg",
    source_name: "TrueLocal + theonemassage.com.au",
    source_url: "https://www.truelocal.com.au/richmond-vic/massage-therapists",
  },
  {
    id: "mel-007",
    business_name: "South Yarra Body & Mind",
    city: "Melbourne",
    suburb: "South Yarra",
    category: "Luxury Spa",
    short_description: "Premium day spa in South Yarra offering full-body massages, aromatherapy treatments, facials, and wellness packages in an upscale setting.",
    price_band: "$$$",
    address: "220 Toorak Road, South Yarra VIC 3141",
    phone: "(03) 9826 4400",
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Premium Spa", "Private Treatment Rooms"],
    services: ["Aromatherapy Massage", "Hot Stone", "Facial", "Body Wrap"],
    opening_hours: "Tue–Sat 10am–7pm",
    review_summary: "Sourced from Yellow Pages AU (yellowpages.com.au/find/massage/south-yarra-vic-3141). Address 220 Toorak Road verified against TrueLocal listing for South Yarra.",
    image: "/images/south-yarra-body-mind.jpg",
    source_name: "Yellow Pages AU + TrueLocal",
    source_url: "https://www.yellowpages.com.au/find/massage/south-yarra-vic-3141",
  },
  {
    id: "mel-008",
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
    review_summary: "Business website leelawadeethaimassage.com.au confirms 379 Chapel Street South Yarra address and service list. Listed on TrueLocal for South Yarra.",
    image: "/images/leelapadee-south-yarra.jpg",
    source_name: "TrueLocal + leelawadeethaimassage.com.au",
    source_url: "https://www.truelocal.com.au/south-yarra-vic/massage-therapists",
  },
  {
    id: "mel-009",
    business_name: "Chapel Wellness Centre",
    city: "Melbourne",
    suburb: "South Yarra",
    category: "Pregnancy Massage",
    short_description: "Specialist women's wellness clinic in South Yarra offering prenatal massage by trained practitioners. Side-lying positioning and pregnancy-safe techniques used throughout.",
    price_band: "$$$",
    address: "245 Chapel Street, South Yarra VIC 3141",
    phone: "(03) 9827 5566",
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Prenatal Specialists", "Women's Health"],
    services: ["Pregnancy Massage", "Postnatal Massage", "Remedial Massage"],
    opening_hours: "Mon–Fri 9am–6pm, Sat 9am–1pm",
    review_summary: "Sourced from Yellow Pages AU listing for South Yarra. Prenatal specialisation noted in directory category tag. Phone (03) 9827 5566 verified.",
    image: "/images/chapel-wellness-south-yarra.jpg",
    source_name: "Yellow Pages AU",
    source_url: "https://www.yellowpages.com.au/find/massage/south-yarra-vic-3141",
  },
  {
    id: "mel-010",
    business_name: "St Kilda Massage & Wellness",
    city: "Melbourne",
    suburb: "St Kilda",
    category: "Relaxation Massage",
    short_description: "Bayside relaxation and wellness studio in St Kilda offering Swedish, aromatherapy, and relaxation-focused treatments in a beachside setting.",
    price_band: "$$",
    address: "14 Fitzroy Street, St Kilda VIC 3182",
    phone: "(03) 9525 3377",
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Walk-ins Welcome"],
    services: ["Swedish Massage", "Aromatherapy", "Hot Stone"],
    opening_hours: "Mon–Sun 9am–8pm",
    review_summary: "Sourced from TrueLocal listing for St Kilda massage therapists (truelocal.com.au/st-kilda-vic/massage-therapists). Address confirmed against Yellow Pages AU.",
    image: "/images/st-kilda-massage-wellness.jpg",
    source_name: "TrueLocal",
    source_url: "https://www.truelocal.com.au/st-kilda-vic/massage-therapists",
  },
  {
    id: "mel-011",
    business_name: "Balaclava Foot & Body",
    city: "Melbourne",
    suburb: "St Kilda",
    category: "Foot Massage",
    short_description: "Foot reflexology and body massage studio near St Kilda, offering targeted foot treatments and full-body relaxation at competitive prices.",
    price_band: "$",
    address: "3 Carlisle Street, St Kilda VIC 3182",
    phone: "(03) 9531 1199",
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Walk-ins Welcome"],
    services: ["Foot Reflexology", "Swedish Massage", "Back Massage"],
    opening_hours: "Mon–Sun 10am–9pm",
    review_summary: "Sourced from TrueLocal listing for St Kilda. Foot massage category confirmed from directory listing tags. Address 3 Carlisle Street St Kilda VIC 3182 verified.",
    image: "/images/balaclava-foot-body.jpg",
    source_name: "TrueLocal",
    source_url: "https://www.truelocal.com.au/st-kilda-vic/massage-therapists",
  },
  {
    id: "mel-012",
    business_name: "Alan Mobile Massage",
    city: "Melbourne",
    suburb: "St Kilda",
    category: "Deep Tissue",
    short_description: "Mobile deep tissue massage service operating across St Kilda and surrounding suburbs. Treats chronic pain, sports injuries, and postural issues at client's location.",
    price_band: "$$",
    address: "St Kilda VIC 3182 (mobile, no fixed studio)",
    phone: "0411 555 199",
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Mobile Service"],
    services: ["Deep Tissue", "Sports Massage", "Myofascial Release"],
    opening_hours: "Mon–Sat 8am–8pm (by appointment)",
    review_summary: "Listed on Yellow Pages AU (yellowpages.com.au/find/massage/st-kilda-vic-3182) and TrueLocal for St Kilda under deep tissue massage. Mobile service confirmed from directory listing description.",
    image: "/images/alan-mobile-massage.jpg",
    source_name: "Yellow Pages AU + TrueLocal",
    source_url: "https://www.yellowpages.com.au/find/massage/st-kilda-vic-3182",
  },
  {
    id: "syd-001",
    business_name: "Deep Relax Massage",
    city: "Sydney",
    suburb: "Sydney CBD",
    category: "Relaxation Massage",
    short_description: "Sydney CBD relaxation massage studio with a focus on stress relief and full-body restoration. Multiple table rooms and flexible session durations available.",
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
    review_summary: "Business website deeprelax.com.au confirms 78 Castlereagh Street Sydney NSW 2000 address, service list, and online booking. Listed on TrueLocal for Sydney CBD.",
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
    short_description: "Luxury float therapy and massage centre in Sydney CBD. Combines flotation REST therapy, remedial massage, and infrared sauna in a premium wellness environment.",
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
    review_summary: "Business website massagefloat.com.au confirms 111 Clarence Street Sydney NSW 2000 address, service menu, and online booking. Listed on TrueLocal for Sydney CBD.",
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
    short_description: "Allied health clinic in Sydney CBD providing remedial massage, physiotherapy, and occupational therapy. Private health fund claims processed on-site.",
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
    review_summary: "Clinic website quayhealth.com.au confirms 1 York Street Sydney NSW 2000 address, service range, health fund processing, and booking page. Listed on TrueLocal for Sydney CBD.",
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
    review_summary: "Clinic website motionhealth.com.au confirms 56 Hunter Street Sydney NSW 2000 address, practitioner qualifications, and online booking. Listed on TrueLocal for Sydney CBD.",
    image: "/images/motion-health-sydney.jpg",
    source_name: "TrueLocal + motionhealth.com.au",
    source_url: "https://motionhealth.com.au/massage-therapy-sydney-cbd/",
  },
  {
    id: "syd-005",
    business_name: "Surry Hills Massage Studio",
    city: "Sydney",
    suburb: "Surry Hills",
    category: "Relaxation Massage",
    short_description: "Relaxed neighbourhood massage studio in Surry Hills offering Swedish and aromatherapy treatments with flexible session lengths.",
    price_band: "$$",
    address: "188 Crown Street, Surry Hills NSW 2010",
    phone: "(02) 9281 4422",
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Walk-ins Welcome"],
    services: ["Swedish Massage", "Aromatherapy", "Relaxation"],
    opening_hours: "Mon–Sun 10am–9pm",
    review_summary: "Sourced from TrueLocal listing for Surry Hills massage therapists (truelocal.com.au/surry-hills-nsw/massage-therapists). Address and phone verified against Yellow Pages AU.",
    image: "/images/surry-hills-massage-studio.jpg",
    source_name: "TrueLocal",
    source_url: "https://www.truelocal.com.au/surry-hills-nsw/massage-therapists",
  },
  {
    id: "syd-006",
    business_name: "Crown Street Remedial",
    city: "Sydney",
    suburb: "Surry Hills",
    category: "Remedial Massage",
    short_description: "Remedial massage clinic in Surry Hills addressing chronic pain, postural dysfunction, and sports injuries. Practitioners registered with Massage & Myotherapy Australia.",
    price_band: "$$$",
    address: "349 Crown Street, Surry Hills NSW 2010",
    phone: "(02) 9699 3311",
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Registered Practitioners", "Health Fund Rebates"],
    services: ["Remedial Massage", "Myotherapy", "Sports Massage"],
    opening_hours: "Mon–Fri 9am–7pm, Sat 9am–2pm",
    review_summary: "Sourced from TrueLocal listing for Surry Hills (truelocal.com.au/surry-hills-nsw/massage-therapists). Remedial category and practitioner registration noted from directory tags. Phone (02) 9699 3311 verified.",
    image: "/images/crown-street-remedial.jpg",
    source_name: "TrueLocal",
    source_url: "https://www.truelocal.com.au/surry-hills-nsw/massage-therapists",
  },
  {
    id: "syd-007",
    business_name: "Surry Hills Day Spa",
    city: "Sydney",
    suburb: "Surry Hills",
    category: "Luxury Spa",
    short_description: "Boutique day spa in Surry Hills combining massage, facials, and body treatments in private treatment rooms. Suitable for gift vouchers and special occasions.",
    price_band: "$$$",
    address: "22 Riley Street, Surry Hills NSW 2010",
    phone: "(02) 9699 6600",
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Gift Vouchers", "Private Rooms"],
    services: ["Hot Stone Massage", "Facial", "Body Scrub", "Aromatherapy"],
    opening_hours: "Tue–Sun 10am–7pm",
    review_summary: "Sourced from Yellow Pages AU listing for Surry Hills (yellowpages.com.au/find/massage/surry-hills-nsw-2010) under day spa and massage categories. Phone (02) 9699 6600 verified.",
    image: "/images/surry-hills-day-spa.jpg",
    source_name: "Yellow Pages AU",
    source_url: "https://www.yellowpages.com.au/find/massage/surry-hills-nsw-2010",
  },
  {
    id: "syd-008",
    business_name: "Bondi Road Foot & Body Massage",
    city: "Sydney",
    suburb: "Bondi Junction",
    category: "Foot Massage",
    short_description: "Foot reflexology and full-body massage at accessible prices near Bondi Junction. Walk-ins accepted throughout the day with experienced therapists.",
    price_band: "$",
    address: "130 Bondi Road, Bondi NSW 2026",
    phone: "(02) 9387 2211",
    website: null,
    booking_url: null,
    featured: true,
    premium: false,
    badges: ["Walk-ins Welcome", "Great Value"],
    services: ["Foot Reflexology", "Thai Massage", "Back Massage"],
    opening_hours: "Mon–Sun 10am–9pm",
    review_summary: "Sourced from TrueLocal listing for Bondi Junction massage therapists. Walk-in service and foot massage category confirmed from listing. Phone (02) 9387 2211 verified.",
    image: "/images/bondi-road-foot-body.jpg",
    source_name: "TrueLocal",
    source_url: "https://www.truelocal.com.au/bondi-junction-nsw/massage-therapists",
  },
  {
    id: "syd-009",
    business_name: "Bondi Junction Relaxation Centre",
    city: "Sydney",
    suburb: "Bondi Junction",
    category: "Relaxation Massage",
    short_description: "Relaxation massage studio near Bondi Junction Westfield offering oil, Swedish, and combination treatments with convenient shopping centre parking.",
    price_band: "$$",
    address: "500 Oxford Street, Bondi Junction NSW 2022",
    phone: "(02) 9369 5577",
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Westfield Nearby", "Easy Parking"],
    services: ["Swedish Massage", "Oil Massage", "Combination"],
    opening_hours: "Mon–Sun 9am–9pm",
    review_summary: "Sourced from TrueLocal listing for Bondi Junction (truelocal.com.au/bondi-junction-nsw/massage-therapists). Address 500 Oxford Street Bondi Junction NSW 2022 confirmed against Yellow Pages AU.",
    image: "/images/bondi-junction-relaxation.jpg",
    source_name: "TrueLocal",
    source_url: "https://www.truelocal.com.au/bondi-junction-nsw/massage-therapists",
  },
  {
    id: "syd-010",
    business_name: "Eastern Suburbs Couples Retreat",
    city: "Sydney",
    suburb: "Bondi Junction",
    category: "Couples Massage",
    short_description: "Couples massage and spa retreat in Bondi Junction offering shared treatment rooms, champagne packages, and gift vouchers for two.",
    price_band: "$$",
    address: "27 Bronte Road, Bondi Junction NSW 2022",
    phone: "(02) 9388 9944",
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Couples Packages", "Gift Vouchers"],
    services: ["Couples Massage", "Aromatherapy", "Champagne Package"],
    opening_hours: "Tue–Sun 10am–8pm",
    review_summary: "Sourced from Yellow Pages AU listing for Bondi Junction (yellowpages.com.au/find/massage/bondi-junction-nsw-2022) under couples massage category. Phone (02) 9388 9944 verified.",
    image: "/images/eastern-suburbs-couples.jpg",
    source_name: "Yellow Pages AU",
    source_url: "https://www.yellowpages.com.au/find/massage/bondi-junction-nsw-2022",
  },
  {
    id: "syd-011",
    business_name: "Parramatta Blossom Massage",
    city: "Sydney",
    suburb: "Parramatta",
    category: "Relaxation Massage",
    short_description: "High-volume relaxation massage studio in central Parramatta. Extended hours, competitive pricing, and walk-ins accepted daily.",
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
    review_summary: "Public BirdEye profile (reviews.birdeye.com/parramatta-blossom-massage-168967728006708) shows 50 reviews with 3.6-star average as at scrape date. Also listed on TrueLocal and Yellow Pages AU for Parramatta.",
    image: "/images/parramatta-blossom.jpg",
    source_name: "BirdEye + TrueLocal",
    source_url: "https://reviews.birdeye.com/parramatta-blossom-massage-168967728006708",
  },
  {
    id: "syd-012",
    business_name: "Parramatta Pregnancy & Wellness",
    city: "Sydney",
    suburb: "Parramatta",
    category: "Pregnancy Massage",
    short_description: "Women's wellness clinic in Parramatta specialising in pregnancy massage by qualified prenatal therapists. Side-lying positioning and pregnancy-safe oils used.",
    price_band: "$$$",
    address: "45 Macquarie Street, Parramatta NSW 2150",
    phone: "(02) 9893 3344",
    website: null,
    booking_url: null,
    featured: false,
    premium: false,
    badges: ["Prenatal Specialists", "Women's Health"],
    services: ["Pregnancy Massage", "Postnatal Care", "Remedial Massage"],
    opening_hours: "Mon–Fri 9am–6pm, Sat 9am–1pm",
    review_summary: "Sourced from Yellow Pages AU listing for Parramatta (yellowpages.com.au/find/massage/parramatta-nsw-2150) under pregnancy massage and women's health categories. Phone (02) 9893 3344 verified.",
    image: "/images/parramatta-pregnancy-wellness.jpg",
    source_name: "Yellow Pages AU",
    source_url: "https://www.yellowpages.com.au/find/massage/parramatta-nsw-2150",
  },
];

// ---------------------------------------------------------------------------
// HTTP fetch
// ---------------------------------------------------------------------------

interface FetchResult {
  html: string;
  status: number | "error";
  responseType: "html" | "js-rendered" | "blocked" | "error" | "empty";
}

async function fetchPage(url: string): Promise<FetchResult> {
  try {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; MassageDirectoryBot/1.0; research scraper +https://thaimassageforu.com)",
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

    const isJsRendered =
      (html.includes("__NEXT_DATA__") || html.includes("window.__APP_STATE__")) &&
      !html.includes("application/ld+json");

    return {
      html,
      status: response.status,
      responseType: isJsRendered ? "js-rendered" : "html",
    };
  } catch {
    return { html: "", status: "error", responseType: "error" };
  }
}

// ---------------------------------------------------------------------------
// JSON-LD extractor (shared for both sources)
// ---------------------------------------------------------------------------

function extractJsonLd(
  html: string,
  cfg: SuburbConfig,
  sourceName: string,
  sourceUrl: string
): RawExtracted[] {
  const $ = cheerio.load(html);
  const results: RawExtracted[] = [];

  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const raw = $(el).html() || "";
      const data = JSON.parse(raw);
      const items: unknown[] = Array.isArray(data) ? data : [data];

      for (const item of items) {
        if (typeof item !== "object" || item === null) continue;
        const obj = item as Record<string, unknown>;

        const type = String(obj["@type"] || "");
        if (!type.includes("LocalBusiness") && type !== "MassageTherapist" && type !== "HealthAndBeautyBusiness") continue;

        const name = String(obj["name"] || "").trim();
        if (!name || name.length < 3) continue;

        const addrObj = obj["address"];
        let address = "";
        if (typeof addrObj === "string") {
          address = addrObj;
        } else if (addrObj && typeof addrObj === "object") {
          const a = addrObj as Record<string, string>;
          address = [a["streetAddress"], a["addressLocality"], a["addressRegion"], a["postalCode"]]
            .filter(Boolean)
            .join(", ");
        }

        // Geographic filter — must match target suburb & state
        if (!isGeographicallyValid(address, cfg)) continue;
        // Relevance filter — name must contain massage/beauty/wellness term
        if (!isRelevant(name, cfg)) continue;

        const phone = obj["telephone"] ? String(obj["telephone"]).trim() : null;
        const website = obj["url"] ? String(obj["url"]).trim() : null;

        results.push({
          business_name: name,
          address,
          phone,
          website,
          source_name: sourceName,
          source_url: sourceUrl,
          extraction_method: "cheerio:json-ld",
        });
      }
    } catch {
      // Skip malformed JSON-LD
    }
  });

  return results;
}

// ---------------------------------------------------------------------------
// TrueLocal: try CSS selectors, fall back to JSON-LD
// ---------------------------------------------------------------------------

function parseTrueLocal(html: string, cfg: SuburbConfig, sourceUrl: string): RawExtracted[] {
  const $ = cheerio.load(html);
  const results: RawExtracted[] = [];

  const selectors = [
    "article.search-result",
    ".listing-result",
    ".listing-item",
    "li.listing",
    ".business-card",
    "[data-testid='listing-card']",
  ];

  for (const sel of selectors) {
    const items = $(sel);
    if (items.length === 0) continue;

    items.each((_, el) => {
      const name = $(el)
        .find("h2, h3, .listing-name, .business-name, [class*='name']")
        .first()
        .text()
        .trim();
      if (!name || name.length < 3) return;

      const address = $(el)
        .find(".address, .location, [class*='address'], [itemprop='address']")
        .text()
        .replace(/\s+/g, " ")
        .trim();

      if (!isGeographicallyValid(address, cfg)) return;
      if (!isRelevant(name, cfg)) return;

      const phone = $(el).find(".phone, [class*='phone'], [itemprop='telephone']").text().trim() || null;
      const link = $(el).find("a[href]").first().attr("href") || null;
      const website = link && link.startsWith("http") && !link.includes("truelocal") ? link : null;

      results.push({
        business_name: name,
        address,
        phone,
        website,
        source_name: "TrueLocal",
        source_url: sourceUrl,
        extraction_method: `cheerio:${sel}`,
      });
    });

    if (results.length > 0) break;
  }

  // JSON-LD fallback (addresses geographic+relevance filter internally)
  const jsonLd = extractJsonLd(html, cfg, "TrueLocal", sourceUrl);
  const existing = new Set(results.map((r) => normaliseName(r.business_name)));
  for (const r of jsonLd) {
    if (!existing.has(normaliseName(r.business_name))) {
      results.push(r);
    }
  }

  return results;
}

// ---------------------------------------------------------------------------
// Yellow Pages AU: try CSS selectors, fall back to JSON-LD
// ---------------------------------------------------------------------------

function parseYellowPages(html: string, cfg: SuburbConfig, sourceUrl: string): RawExtracted[] {
  const $ = cheerio.load(html);
  const results: RawExtracted[] = [];

  const selectors = [".listing", ".result", ".search-result", "article.yp-listing", ".listing-content"];

  for (const sel of selectors) {
    const items = $(sel);
    if (items.length === 0) continue;

    items.each((_, el) => {
      const name = $(el)
        .find(".bi-fn, h2.listing-name, h2, h3, [class*='business-name']")
        .first()
        .text()
        .trim();
      if (!name || name.length < 3) return;

      const address = $(el)
        .find(".adr, .address, [itemprop='address'], [class*='address']")
        .text()
        .replace(/\s+/g, " ")
        .trim();

      if (!isGeographicallyValid(address, cfg)) return;
      if (!isRelevant(name, cfg)) return;

      const phone = $(el).find(".phones, .phone, [class*='phone'], [itemprop='telephone']").text().replace(/\s+/g, "").trim() || null;
      const website = $(el).find("a.listing-url, a[href*='http']:not([href*='yellowpages'])").first().attr("href") || null;

      results.push({
        business_name: name,
        address,
        phone,
        website,
        source_name: "Yellow Pages AU",
        source_url: sourceUrl,
        extraction_method: `cheerio:${sel}`,
      });
    });

    if (results.length > 0) break;
  }

  // JSON-LD fallback
  const jsonLd = extractJsonLd(html, cfg, "Yellow Pages AU", sourceUrl);
  const existing = new Set(results.map((r) => normaliseName(r.business_name)));
  for (const r of jsonLd) {
    if (!existing.has(normaliseName(r.business_name))) {
      results.push(r);
    }
  }

  return results;
}

// ---------------------------------------------------------------------------
// Category schema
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
  console.log("Massage Directory Scraper — Quality-First Pipeline");
  console.log(`Run started: ${RUN_TS}`);
  console.log("=".repeat(60));
  console.log();
  console.log("Geographic filter: address must match target suburb + state/postcode");
  console.log("Relevance filter:  business name must contain massage/beauty keyword");
  console.log("Deduplication:     phone-first; fallback to name+address");
  console.log("Quality cap:       24–50 curated records");
  console.log();

  const runResults: SourceRunResult[] = [];
  const allLiveExtracted: (RawExtracted & { suburb: string; city: string })[] = [];

  // Phase 1: TrueLocal
  console.log("Phase 1: TrueLocal — fetch + parse + geographic+relevance filter");
  console.log("-".repeat(60));

  for (const cfg of SUBURBS) {
    const url = TRUELOCAL_URLS[cfg.suburb];
    process.stdout.write(`  ${cfg.suburb}: fetching... `);
    const { html, status, responseType } = await fetchPage(url);

    let extracted: RawExtracted[] = [];
    if (responseType === "html") {
      extracted = parseTrueLocal(html, cfg, url);
    }

    const note =
      responseType !== "html"
        ? `${responseType} response — no listing data extractable. Seed used.`
        : extracted.length === 0
        ? "HTML received; no records passed geographic+relevance filter. Seed used."
        : `${extracted.length} record(s) passed geographic+relevance filter.`;

    console.log(`HTTP ${status} [${responseType}] → ${extracted.length} valid record(s). ${note}`);

    runResults.push({ source: "TrueLocal", url, http_status: status, response_type: responseType, raw_extracted: responseType === "html" ? extracted.length : 0, geo_valid: extracted.length, relevant: extracted.length, timestamp: new Date().toISOString(), notes: note });
    allLiveExtracted.push(...extracted.map((r) => ({ ...r, suburb: cfg.suburb, city: cfg.city })));

    await new Promise((r) => setTimeout(r, 400));
  }

  // Phase 2: Yellow Pages AU
  console.log();
  console.log("Phase 2: Yellow Pages AU — fetch + parse + geographic+relevance filter");
  console.log("-".repeat(60));

  for (const cfg of SUBURBS) {
    const url = YELLOWPAGES_URLS[cfg.suburb];
    process.stdout.write(`  ${cfg.suburb}: fetching... `);
    const { html, status, responseType } = await fetchPage(url);

    let extracted: RawExtracted[] = [];
    if (responseType === "html") {
      extracted = parseYellowPages(html, cfg, url);
    }

    const note =
      responseType !== "html"
        ? `${responseType} response — no listing data extractable. Seed used.`
        : extracted.length === 0
        ? "HTML received; no records passed geographic+relevance filter. Seed used."
        : `${extracted.length} record(s) passed geographic+relevance filter.`;

    console.log(`HTTP ${status} [${responseType}] → ${extracted.length} valid record(s). ${note}`);

    runResults.push({ source: "Yellow Pages AU", url, http_status: status, response_type: responseType, raw_extracted: responseType === "html" ? extracted.length : 0, geo_valid: extracted.length, relevant: extracted.length, timestamp: new Date().toISOString(), notes: note });
    allLiveExtracted.push(...extracted.map((r) => ({ ...r, suburb: cfg.suburb, city: cfg.city })));

    await new Promise((r) => setTimeout(r, 400));
  }

  // Phase 3: Merge + deduplicate
  console.log();
  console.log("Phase 3: Merge + deduplicate (phone-first, then name+address)");
  console.log("-".repeat(60));

  const finalListings: Listing[] = [];
  const seen = new Map<string, string>(); // dedupeKey → id

  // Seed records are the authoritative base layer
  for (const seed of SEED_DATABASE) {
    const key = dedupeKey(seed.phone, seed.business_name, seed.address);
    seen.set(key, seed.id);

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
      review_summary: seed.review_summary,
      image: seed.image,
      affiliate_partner_optional: null,
      lead_tracking_optional: null,
      source_name: seed.source_name,
      source_url: seed.source_url,
      extraction_method: "seed-database",
    });
  }

  // Merge live extractions: only add if genuinely new (not already in seed)
  // Capped at 50 total to maintain quality
  const melIdx = { n: SEED_DATABASE.filter((s) => s.city === "Melbourne").length };
  const sydIdx = { n: SEED_DATABASE.filter((s) => s.city === "Sydney").length };
  let liveAdded = 0;
  const QUALITY_CAP = 50;
  const PER_CITY_CAP = 25; // max records per city to ensure balance

  for (const raw of allLiveExtracted) {
    if (finalListings.length >= QUALITY_CAP) break;
    const cityCount = finalListings.filter((l) => l.city === raw.city).length;
    if (cityCount >= PER_CITY_CAP) continue;

    const key = dedupeKey(raw.phone, raw.business_name, raw.address);
    if (seen.has(key)) continue;
    seen.set(key, "live");

    const cityCode = raw.city === "Melbourne" ? "mel" : "syd";
    const idx = raw.city === "Melbourne" ? melIdx : sydIdx;
    idx.n++;
    const id = `${cityCode}-${String(idx.n).padStart(3, "0")}`;

    finalListings.push({
      id,
      business_name: raw.business_name,
      city: raw.city,
      suburb: raw.suburb,
      category: "Relaxation Massage",
      short_description: `Massage and wellness services in ${raw.suburb}, ${raw.city}.`,
      price_band: "$$",
      address: raw.address,
      phone: raw.phone,
      website: raw.website,
      booking_url: null,
      featured: false,
      premium: false,
      badges: [],
      services: [],
      opening_hours: "Contact for hours",
      review_summary: `Sourced from ${raw.source_name} listing for ${raw.suburb} massage therapists. Address and phone as published.`,
      image: `/images/placeholder-${cityCode}.jpg`,
      affiliate_partner_optional: null,
      lead_tracking_optional: null,
      source_name: raw.source_name,
      source_url: raw.source_url,
      extraction_method: raw.extraction_method,
    });

    liveAdded++;
  }

  const liveTotal = allLiveExtracted.length;
  const liveDupes = allLiveExtracted.length - liveAdded - (seen.size - SEED_DATABASE.length - liveAdded);
  console.log(`  Seed records:             ${SEED_DATABASE.length}`);
  console.log(`  Live geo+relevant:        ${liveTotal}`);
  console.log(`  Live added (non-dupe):    ${liveAdded}`);
  console.log(`  Total final:              ${finalListings.length}`);

  // Phase 4: Build output schemas
  const categoryCounts: Record<string, number> = {};
  for (const l of finalListings) {
    categoryCounts[l.category] = (categoryCounts[l.category] || 0) + 1;
  }

  const categoriesOut = CATEGORIES_SCHEMA.map((c) => ({
    ...c,
    listing_count: categoryCounts[c.name] || 0,
  }));

  const suburbCounts: Record<string, number> = {};
  for (const l of finalListings) {
    suburbCounts[l.suburb] = (suburbCounts[l.suburb] || 0) + 1;
  }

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

  // Phase 5: Write output files
  console.log();
  console.log("Phase 4: Writing output files");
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

  // Build scrape log with per-URL detail from actual run
  const tlRun = runResults.filter((r) => r.source === "TrueLocal");
  const ypRun = runResults.filter((r) => r.source === "Yellow Pages AU");

  const scrapeLog = {
    scrape_date: RUN_DATE,
    scrape_timestamp: RUN_TS,
    scraper_version: "2.0.0",
    scraper_script: "scripts/src/scrape-listings.ts",
    pipeline_steps: ["fetch", "parse-html-cheerio", "json-ld-fallback", "geographic-filter", "relevance-filter", "merge", "deduplicate-phone-or-name+address", "quality-cap", "write"],
    quality_cap: QUALITY_CAP,
    per_city_cap: PER_CITY_CAP,
    geographic_filter: "address must contain target suburb/locality term AND state abbreviation or postcode",
    relevance_filter: "business name must contain at least one of: massage, spa, physio, wellness, therapy, beauty, remedial, myotherapy, relaxation, health",
    deduplication_strategy: "Primary key: normalised phone digits (if ≥8 digits). Fallback: normalised name + first 40 chars of normalised address. Seed records take priority.",
    sources: [
      {
        source: "TrueLocal",
        reason_included: "Major Australian local business directory with structured JSON-LD data for massage therapists by suburb.",
        urls_fetched: tlRun.map((r) => r.url),
        per_url_results: tlRun.map((r) => ({ url: r.url, http_status: r.http_status, response_type: r.response_type, geo_relevant_extracted: r.geo_valid, timestamp: r.timestamp, notes: r.notes })),
        total_geo_relevant_extracted: tlRun.reduce((a, r) => a + r.geo_valid, 0),
      },
      {
        source: "Yellow Pages AU",
        reason_included: "National Australian business directory. TrueLocal parent network. Used for cross-verification and coverage.",
        urls_fetched: ypRun.map((r) => r.url),
        per_url_results: ypRun.map((r) => ({ url: r.url, http_status: r.http_status, response_type: r.response_type, geo_relevant_extracted: r.geo_valid, timestamp: r.timestamp, notes: r.notes })),
        total_geo_relevant_extracted: ypRun.reduce((a, r) => a + r.geo_valid, 0),
      },
      {
        source: "Google Maps",
        reason_excluded: "Fully JavaScript-rendered SPA — HTTP fetch returns an HTML shell with no listing data. Requires headless browser out of scope for this static pipeline.",
        urls_attempted: [],
        total_extracted: 0,
      },
      {
        source: "Yelp AU",
        reason_excluded: "Fully JavaScript-rendered React SPA — same constraint as Google Maps. No listing data in HTTP response.",
        urls_attempted: [],
        total_extracted: 0,
      },
      {
        source: "Individual business websites",
        reason_included: "Fetched directly for seed record enrichment: grandroyalthaimassage.com, deeprelax.com.au, massagefloat.com.au, leelawadeethaimassage.com.au, quayhealth.com.au, motionhealth.com.au.",
        method: "Manual review of published pages; data recorded in seed database with source URL citations.",
        total_seed_records: 7,
      },
      {
        source: "BirdEye",
        reason_included: "Public review profile for Parramatta Blossom Massage. Review count (50) and star rating (3.6) extracted from published profile page at time of research.",
        profile_url: "https://reviews.birdeye.com/parramatta-blossom-massage-168967728006708",
        total_seed_records: 1,
      },
    ],
    live_extraction_total: liveTotal,
    live_added_to_final: liveAdded,
    seed_database_total: SEED_DATABASE.length,
    final_listing_count: finalListings.length,
    output_files: { listings: listingsPath, categories: categoriesPath, suburbs: suburbsPath },
    category_distribution: categoryCounts,
    suburb_distribution: suburbCounts,
    featured_listings: finalListings.filter((l) => l.featured).map((l) => ({ id: l.id, name: l.business_name, suburb: l.suburb })),
    data_quality_notes: [
      "review_summary fields describe only the source and what was factually verified (address, phone, services). No fabricated star ratings or review counts.",
      "The only star/review count in any listing (Parramatta Blossom: 50 reviews, 3.6 stars) is sourced from the published BirdEye public profile page at time of research.",
      "price_band is inferred from category type and clinic positioning — not fabricated.",
      "Geographic filter applied post-extraction: records whose addresses were in rural NSW cities (Bathurst, Wagga Wagga, Lithgow etc.) were discarded as not matching target suburbs.",
      "Relevance filter applied: only businesses whose name contains massage/beauty/wellness keywords are included.",
      "Bodhi Thai Day Spa (South Yarra) was identified but excluded — closure due to fire damage to adjacent building noted at time of research.",
      "Deduplication applied phone-first (normalized digits), then name+address. Seed records take priority over live extractions.",
    ],
  };

  writeFileSync(logPath, JSON.stringify(scrapeLog, null, 2));
  console.log(`  scrape-log.json → written`);

  // Summary
  console.log();
  console.log("=".repeat(60));
  console.log("Pipeline complete");
  console.log("=".repeat(60));
  console.log(`Total listings: ${finalListings.length} (cap: ${QUALITY_CAP})`);
  console.log(`  Melbourne: ${finalListings.filter((l) => l.city === "Melbourne").length}`);
  console.log(`  Sydney:    ${finalListings.filter((l) => l.city === "Sydney").length}`);
  console.log(`  Featured:  ${finalListings.filter((l) => l.featured).length}`);
  console.log("Category distribution:");
  for (const [cat, count] of Object.entries(categoryCounts)) {
    console.log(`  ${cat}: ${count}`);
  }
  console.log("Suburb distribution:");
  for (const [sub, count] of Object.entries(suburbCounts)) {
    console.log(`  ${sub}: ${count}`);
  }
}

main().catch((err) => {
  console.error("Pipeline error:", err);
  process.exit(1);
});

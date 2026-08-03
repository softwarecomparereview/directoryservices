import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const DOCS = path.join(ROOT, 'docs');
const PUBLIC = path.join(ROOT, 'public');

// ── ANALYTICS ──
// GA4 measurement ID for thaimassageforu.com. Emitted into every generated page so a full
// rebuild never strips analytics out of the published docs/ output.
const GA4_ID = 'G-3CBC79PGH6';
const ga4Tag = `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA4_ID}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', '${GA4_ID}');
</script>`;

// ── SHARED TEMPLATE ──
function html({ title, description, canonical, bodyClass = '', ogImage = 'images/hero-homepage.png', schema = null, children }) {
  const schemaTag = schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="https://thaimassageforu.com/${canonical}">
<link rel="icon" href="images/logo.png" type="image/png">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="https://thaimassageforu.com/${ogImage}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://thaimassageforu.com/${canonical}">
<meta property="og:site_name" content="Massage Services For You">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="https://thaimassageforu.com/${ogImage}">
${schemaTag}
<link rel="stylesheet" href="css/style.css">
${ga4Tag}
</head>
<body class="${bodyClass}">
${nav()}
${children}
${footer()}
<script src="js/main.js"></script>
</body>
</html>`;
}

function nav() {
  return `<nav class="nav">
  <div class="container nav-inner">
    <a href="index.html" class="nav-brand">
      <img src="images/logo.png" alt="Massage Services For You Logo" width="32" height="32">
      Massage Services For You
    </a>
    <div class="nav-links">
      <a href="directory.html">Directory</a>
      <a href="melbourne.html">Melbourne</a>
      <a href="sydney.html">Sydney</a>
      <a href="services.html">Services</a>
      <a href="article-best-massage-melbourne.html">Guides</a>
      <a href="advertise.html" class="nav-cta">Get Listed</a>
    </div>
    <button class="nav-toggle" id="navToggle" aria-label="Toggle menu">
      <span></span><span></span><span></span>
    </button>
  </div>
  <div class="nav-mobile" id="navMobile">
    <a href="index.html">Home</a>
    <a href="directory.html">Directory</a>
    <a href="melbourne.html">Melbourne</a>
    <a href="sydney.html">Sydney</a>
    <a href="services.html">Services</a>
    <a href="featured-listings.html">Featured</a>
    <a href="about.html">About</a>
    <a href="advertise.html" class="nav-cta">Get Listed</a>
  </div>
</nav>`;
}

function footer() {
  return `<footer class="footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <p class="footer-brand">Massage Services For You</p>
        <p class="footer-tagline">Independent editorial directory of premium massage, beauty, and therapy providers in Melbourne and Sydney.</p>
        <a href="directory.html" class="view-all" style="color:rgba(255,255,255,0.6);font-size:0.85rem;">Browse directory →</a>
      </div>
      <div>
        <p class="footer-col-title">Melbourne</p>
        <div class="footer-links">
          <a href="melbourne.html">Melbourne Guide</a>
          <a href="melbourne-cbd.html">Melbourne CBD</a>
          <a href="south-yarra.html">South Yarra</a>
          <a href="richmond.html">Richmond</a>
          <a href="st-kilda.html">St Kilda</a>
        </div>
      </div>
      <div>
        <p class="footer-col-title">Sydney</p>
        <div class="footer-links">
          <a href="sydney.html">Sydney Guide</a>
          <a href="sydney-cbd.html">Sydney CBD</a>
          <a href="surry-hills.html">Surry Hills</a>
          <a href="bondi-junction.html">Bondi Junction</a>
          <a href="parramatta.html">Parramatta</a>
        </div>
      </div>
      <div>
        <p class="footer-col-title">Guides & Company</p>
        <div class="footer-links">
          <a href="article-best-massage-melbourne.html">Best of Melbourne</a>
          <a href="article-best-massage-sydney.html">Best of Sydney</a>
          <a href="article-deep-tissue-vs-relaxation.html">Deep Tissue vs Relaxation</a>
          <a href="about.html">About</a>
          <a href="advertise.html">Advertise</a>
          <a href="affiliate.html">Affiliate Disclosure</a>
          <a href="privacy-policy.html">Privacy Policy</a>
        </div>
      </div>
    </div>
    <div class="footer-bar">
      <span>© 2025 Massage Services For You. Independent editorial guide.</span>
      <div style="display:flex;gap:1.25rem;">
        <a href="privacy-policy.html">Privacy</a>
        <a href="affiliate.html">Disclosure</a>
        <a href="contact.html">Contact</a>
      </div>
    </div>
  </div>
</footer>`;
}

// Premium top listings sort above ordinary featured listings everywhere they appear.
// Order within the premium group is controlled by `premium_rank` (lower ranks first).
//
// The tier is opt-in via `premium_tier: "top-listing"`. The older boolean `premium` field
// exists on a number of legacy records but was never rendered, so it is deliberately NOT
// treated as a paid top-listing signal — otherwise those records would be silently promoted.
function isTopListing(l) {
  return l.premium === true && l.premium_tier === 'top-listing';
}

function placementWeight(l) {
  if (isTopListing(l)) return 0;
  if (l.featured) return 1;
  return 2;
}

function byPlacement(a, b) {
  const w = placementWeight(a) - placementWeight(b);
  if (w !== 0) return w;
  const ra = Number.isFinite(a.premium_rank) ? a.premium_rank : 999;
  const rb = Number.isFinite(b.premium_rank) ? b.premium_rank : 999;
  return ra - rb;
}

function listingCard(l) {
  const catMap = {
    'Relaxation Massage': 'images/category-relaxation.png',
    'Deep Tissue Massage': 'images/category-deep-tissue.png',
    'Remedial Massage': 'images/category-remedial.png',
    'Couples Massage': 'images/category-couples.png',
    'Pregnancy Massage': 'images/category-pregnancy.png',
    'Foot Massage & Reflexology': 'images/category-foot.png',
    'Luxury Spa & Beauty': 'images/category-luxury-spa.png',
  };
  const imgSrc = (l.image && !l.image.includes('placeholder')) ? l.image : (catMap[l.category] || 'images/category-relaxation.png');
  const isPremium = isTopListing(l);
  const premium = isPremium ? `<span class="badge badge-premium">★ Premium</span>` : '';
  const featuredBadge = (l.featured && !isPremium) ? `<span class="badge badge-featured">Featured</span>` : '';
  const price = l.price_band ? `<span class="badge badge-price">${l.price_band}</span>` : '';
  const tagLimit = isPremium ? 3 : 2;
  const tags = (l.badges || []).slice(0, tagLimit).map(b => `<span class="card-tag">${b}</span>`).join('');
  // Outbound click attribution. `data-listing-*` attributes are picked up by the delegated
  // tracker in js/main.js, which forwards them to GA4 as `listing_click` events.
  const track = (action) => ` data-listing-id="${l.id}" data-listing-name="${l.business_name}" data-listing-tier="${isPremium ? 'premium' : (l.featured ? 'featured' : 'standard')}" data-listing-action="${action}"`;
  const booking = l.booking_url ? `<a href="${l.booking_url}" target="_blank" rel="noopener" class="btn btn-primary btn-sm"${track('booking')}>Book Now</a>` : '';
  const website = l.website ? `<a href="${l.website}" target="_blank" rel="noopener" class="btn btn-outline btn-sm"${track('website')}>Website ↗</a>` : '';
  const hours = l.opening_hours ? `<p class="card-hours">⏰ ${l.opening_hours}</p>` : '';
  const phone = isPremium && l.phone ? `<p class="card-phone">☎ <a href="tel:${l.phone.replace(/\s+/g, '')}"${track('phone')}>${l.phone}</a></p>` : '';
  const cardClass = ['card', isPremium ? 'premium' : (l.featured ? 'featured' : '')].filter(Boolean).join(' ');
  return `<div class="${cardClass}"${isPremium ? ` data-premium-listing="${l.id}"` : ''}>
  <div class="card-img">
    <img src="${imgSrc}" alt="${l.business_name}" loading="lazy">
    <div class="card-badges">${premium}${featuredBadge}${price}</div>
  </div>
  <div class="card-body">
    <p class="card-category">${l.category}</p>
    <h3 class="card-title">${l.business_name}</h3>
    <p class="card-suburb">📍 ${l.suburb}, ${l.city}</p>
    <p class="card-desc">${l.short_description}</p>
    ${tags ? `<div class="card-tags">${tags}</div>` : ''}
    ${hours}${phone ? `
    ${phone}` : ''}
    <div class="card-footer">${booking}${website}</div>
  </div>
</div>`;
}

// Load listings
const listings = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'data/listings.json'), 'utf8')).sort(byPlacement);
const listingCount = listings.length;
const premiumListings = listings.filter(isTopListing);
// Premium top listings are always included in featured placements, ranked first.
const featured = listings.filter(l => l.featured || isTopListing(l)).sort(byPlacement);
const melListings = listings.filter(l => l.city === 'Melbourne');
const sydListings = listings.filter(l => l.city === 'Sydney');

function suburbListings(suburb) {
  return listings
    .filter(l => l.suburb.toLowerCase().replace(/\s+/g, '-') === suburb || l.suburb === suburb)
    .sort(byPlacement);
}

// ── HOME PAGE ──
function genHome() {
  const standardFeaturedHome = featured.filter(l => !isTopListing(l));
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Massage Services For You",
    "url": "https://thaimassageforu.com",
    "description": "The trusted local guide to premium massage, beauty, and therapy services in Melbourne and Sydney.",
    "potentialAction": { "@type": "SearchAction", "target": "https://thaimassageforu.com/directory.html?search={search_term_string}", "query-input": "required name=search_term_string" }
  };
  return html({
    title: "Massage Services For You | Melbourne & Sydney Wellness Directory",
    description: `Find the best massage, beauty, and therapy services in Melbourne and Sydney. Curated suburb guides, ${listingCount} verified listings, and free editorial content.`,
    canonical: "",
    ogImage: "images/hero-homepage.png",
    schema,
    children: `
<div class="hero">
  <img src="images/hero-homepage.png" alt="Serene massage therapy room with warm lighting" class="hero-img">
  <div class="hero-overlay"></div>
  <div class="hero-content">
    <div class="container">
      <h1>Find quality wellness in Melbourne and Sydney.</h1>
      <p>Suburb guides, honest comparisons, and ${listingCount} verified local practitioners — all in one place.</p>
      <div class="btn-group">
        <a href="directory.html" class="btn btn-primary">Browse Directory</a>
        <a href="services.html" class="btn btn-ghost-white">How to choose a service</a>
      </div>
    </div>
  </div>
</div>

<div class="trust-bar">
  <div class="container">
    <div class="trust-bar-inner">
      <span class="trust-item"><span class="trust-icon">🔍</span> ${listingCount} verified listings</span>
      <span class="trust-item"><span class="trust-icon">📍</span> 8 suburbs covered</span>
      <span class="trust-item"><span class="trust-icon">✅</span> Quality-vetted only</span>
      <span class="trust-item"><span class="trust-icon">📖</span> Free editorial guides</span>
    </div>
  </div>
</div>

${premiumListings.length > 0 ? `
<section class="section premium-section">
  <div class="container">
    <div class="section-header-row">
      <div>
        <p class="eyebrow eyebrow-premium">★ Premium top listing${premiumListings.length > 1 ? 's' : ''}</p>
        <h2 class="section-title">Top of the directory</h2>
        <p class="section-lead">Our highest placement tier, verified against the practice's own published information.</p>
      </div>
      <a href="featured-listings.html" class="view-all">How placement works →</a>
    </div>
    <div class="${premiumListings.length === 1 ? 'premium-grid-single' : 'grid-3'}">
      ${premiumListings.slice(0, 3).map(listingCard).join('\n')}
    </div>
  </div>
</section>` : ''}

<section class="section${premiumListings.length > 0 ? '-alt' : ''}">
  <div class="container">
    <div class="section-header-row">
      <div>
        <p class="eyebrow">Hand-picked</p>
        <h2 class="section-title">Featured Practices</h2>
        <p class="section-lead">Clinics and studios that consistently deliver — across technique, environment, and reliability.</p>
      </div>
      <a href="featured-listings.html" class="view-all">View all featured →</a>
    </div>
    <div class="grid-3">
      ${standardFeaturedHome.slice(0, 6).map(listingCard).join('\n')}
    </div>
  </div>
</section>

<div class="section-alt">
  <div class="container">
    <div class="text-center section-header">
      <p class="eyebrow">City guides</p>
      <h2 class="section-title">Explore by City</h2>
    </div>
    <div class="grid-2">
      <a href="melbourne.html" class="city-card">
        <img src="images/hero-melbourne.png" alt="Melbourne wellness">
        <div class="city-card-overlay"></div>
        <div class="city-card-body">
          <p class="city-card-state">📍 Victoria</p>
          <h3 class="city-card-title">Melbourne</h3>
          <p class="city-card-desc">CBD remedial clinics, South Yarra boutique spas, Richmond sports massage, St Kilda bay-side studios.</p>
          <span class="city-card-link">Explore Melbourne guide →</span>
        </div>
      </a>
      <a href="sydney.html" class="city-card">
        <img src="images/hero-sydney.png" alt="Sydney wellness">
        <div class="city-card-overlay"></div>
        <div class="city-card-body">
          <p class="city-card-state">📍 New South Wales</p>
          <h3 class="city-card-title">Sydney</h3>
          <p class="city-card-desc">Surry Hills terrace studios, Bondi Junction premium wellness, Parramatta value providers, and CBD efficiency.</p>
          <span class="city-card-link">Explore Sydney guide →</span>
        </div>
      </a>
    </div>
  </div>
</div>

<section class="section">
  <div class="container">
    <div class="text-center section-header">
      <p class="eyebrow">Service types</p>
      <h2 class="section-title">Not sure what to book?</h2>
      <p class="section-lead">There's a meaningful difference between relaxation, remedial, deep tissue, and luxury treatments. We explain what each one is actually for.</p>
    </div>
    <div class="grid-4">
      <a href="services.html" class="cat-card">
        <div class="cat-icon">💆</div>
        <p class="cat-name">Relaxation Massage</p>
        <p class="cat-desc">Flowing strokes for stress relief and nervous system reset.</p>
      </a>
      <a href="services.html" class="cat-card">
        <div class="cat-icon">💪</div>
        <p class="cat-name">Remedial Massage</p>
        <p class="cat-desc">Clinically targeted treatment for pain, injury, and posture.</p>
      </a>
      <a href="services.html" class="cat-card">
        <div class="cat-icon">🔥</div>
        <p class="cat-name">Deep Tissue Massage</p>
        <p class="cat-desc">Sustained pressure targeting deeper muscle layers and fascia.</p>
      </a>
      <a href="services.html" class="cat-card">
        <div class="cat-icon">✨</div>
        <p class="cat-name">Luxury Spa & Beauty</p>
        <p class="cat-desc">Premium full-sensory treatments and couples packages.</p>
      </a>
    </div>
    <div class="text-center mt-3">
      <a href="services.html" class="btn btn-outline">Read the full service guide</a>
    </div>
  </div>
</section>

<div class="section-alt">
  <div class="container">
    <div class="section-header-row">
      <div>
        <p class="eyebrow">Editorial</p>
        <h2 class="section-title">Wellness Guides</h2>
      </div>
      <a href="article-best-massage-melbourne.html" class="view-all">All articles →</a>
    </div>
    <div class="grid-3">
      <a href="article-best-massage-melbourne.html" class="article-card">
        <div class="article-card-img"><img src="images/article-best-massage-melbourne.png" alt="Best Massage Melbourne"></div>
        <h3 class="article-card-title">Best Massage in Melbourne: How to Compare</h3>
        <p class="article-card-excerpt">Melbourne's wellness market is deeply fragmented. What constitutes the best massage depends entirely on your needs and suburb.</p>
        <span class="article-card-link">Read guide →</span>
      </a>
      <a href="article-best-massage-sydney.html" class="article-card">
        <div class="article-card-img"><img src="images/article-best-massage-sydney.png" alt="Best Massage Sydney"></div>
        <h3 class="article-card-title">Best Massage in Sydney: What Locals Prioritise</h3>
        <p class="article-card-excerpt">Sydney's wellness sector spans luxury east-side spas, clinical CBD centres, and eclectic inner-city studios.</p>
        <span class="article-card-link">Read guide →</span>
      </a>
      <a href="article-deep-tissue-vs-relaxation.html" class="article-card">
        <div class="article-card-img"><img src="images/category-deep-tissue.png" alt="Deep Tissue vs Relaxation"></div>
        <h3 class="article-card-title">Deep Tissue vs Relaxation Massage</h3>
        <p class="article-card-excerpt">The most common mistake clients make is booking the wrong modality. Understanding the difference saves time and money.</p>
        <span class="article-card-link">Read guide →</span>
      </a>
    </div>
  </div>
</div>

<div class="cta-section">
  <h2>Ready to book your next session?</h2>
  <p>Browse our complete directory of massage, beauty, and therapy providers across Melbourne and Sydney — filtered by suburb, modality, and price.</p>
  <div class="btn-group" style="justify-content:center">
    <a href="directory.html" class="btn btn-white">View the Directory</a>
    <a href="about.html" class="btn btn-ghost-white">About this guide</a>
  </div>
</div>
`});
}

// ── DIRECTORY PAGE ──
function genDirectory() {
  return html({
    title: "Provider Directory | Massage Services For You",
    description: `Browse ${listingCount} verified massage, beauty, and therapy providers across Melbourne and Sydney. Filter by city, suburb, category, and price.`,
    canonical: "directory.html",
    children: `
<div class="page-hero">
  <div class="container">
    <p class="page-hero-eyebrow">Full directory</p>
    <h1>Provider Directory</h1>
    <p>${listingCount} verified massage, beauty, and therapy providers across Melbourne and Sydney.</p>
  </div>
</div>
<section class="section">
  <div class="container">
    <button class="mobile-filter-btn" id="mobileFilterBtn">⚙ Filters</button>
    <div class="dir-layout">
      <aside class="filters-panel" id="filtersPanel">
        <h2>Refine results</h2>
        <div class="filter-group">
          <label for="dir-search">Search</label>
          <input class="filter-input" id="dir-search" type="text" placeholder="Business name, suburb…">
        </div>
        <div class="filter-group">
          <label for="dir-city">City</label>
          <select class="filter-select" id="dir-city">
            <option value="">All cities</option>
            <option value="Melbourne">Melbourne</option>
            <option value="Sydney">Sydney</option>
          </select>
        </div>
        <div class="filter-group">
          <label for="dir-cat">Category</label>
          <select class="filter-select" id="dir-cat">
            <option value="">All categories</option>
            <option>Relaxation Massage</option>
            <option>Deep Tissue Massage</option>
            <option>Remedial Massage</option>
            <option>Couples Massage</option>
            <option>Pregnancy Massage</option>
            <option>Foot Massage &amp; Reflexology</option>
            <option>Luxury Spa &amp; Beauty</option>
          </select>
        </div>
        <div class="filter-group">
          <label for="dir-price">Price</label>
          <select class="filter-select" id="dir-price">
            <option value="">Any price</option>
            <option value="$">$ Budget-friendly</option>
            <option value="$$">$$ Mid-range</option>
            <option value="$$$">$$$ Premium</option>
          </select>
        </div>
        <button class="filter-reset" id="dir-reset">Reset all filters</button>
      </aside>
      <div>
        <div class="results-header">
          <p class="results-count" id="dir-count">Loading providers…</p>
        </div>
        <div class="grid-3" id="dir-grid"><p class="loading">Loading listings…</p></div>
      </div>
    </div>
  </div>
</section>
<script src="js/directory.js"></script>
`});
}

// ── FEATURED PAGE ──
function genFeatured() {
  const standardFeatured = featured.filter(l => !isTopListing(l));
  return html({
    title: "Featured Practices | Massage Services For You",
    description: "Hand-picked featured massage and wellness practices in Melbourne and Sydney — selected for quality, reliability, and editorial fit.",
    canonical: "featured-listings.html",
    children: `
<div class="page-hero">
  <div class="container">
    <p class="pill" style="margin-bottom:0.75rem">Editor's picks</p>
    <h1>Featured Practices</h1>
    <p>Practices selected for consistent quality, professional presentation, and genuine client outcomes.</p>
  </div>
</div>
${premiumListings.length > 0 ? `
<section class="section">
  <div class="container">
    <div class="section-header-row">
      <div>
        <p class="eyebrow">Premium top listing${premiumListings.length > 1 ? 's' : ''}</p>
        <h2 class="section-title">Top of the directory</h2>
        <p class="section-lead">Premium partners hold the highest placement tier on this site, and are held to the same verification standard as every other entry.</p>
      </div>
    </div>
    <div class="${premiumListings.length === 1 ? 'premium-grid-single' : 'grid-3'}">
      ${premiumListings.map(listingCard).join('\n')}
    </div>
  </div>
</section>` : ''}
<section class="${premiumListings.length > 0 ? 'section-alt' : 'section'}">
  <div class="container">
    <div class="info-box" style="margin-bottom:2.5rem">
      <h3>How we select featured and premium practices</h3>
      <p style="color:var(--text-muted);font-size:0.9rem;margin-top:0.35rem">Featured placement is based on three editorial criteria: demonstrated quality threshold (consistent reviews and visible credentials), editorial fit (genuine specialisation rather than generic positioning), and audience relevance (practices that consistently match the needs of our readers). Premium top listings sit above featured entries and involve a paid commercial arrangement — they carry a Premium badge on every card so the distinction is always visible. See our <a href="affiliate.html">disclosure policy</a> for full detail.</p>
    </div>
    <p style="font-size:0.875rem;color:var(--text-muted);margin-bottom:1.25rem">${featured.length} highlighted practices${premiumListings.length > 0 ? ` — including ${premiumListings.length} premium top listing${premiumListings.length > 1 ? 's' : ''}` : ''}</p>
    <div class="grid-3">
      ${standardFeatured.map(listingCard).join('\n')}
    </div>
  </div>
</section>
<div class="cta-section">
  <h2>Want your practice featured?</h2>
  <p>We review new listing applications on a rolling basis. Placement is editorially assessed — we look at quality signals, not just advertising interest.</p>
  <a href="advertise.html" class="btn btn-white">View listing options</a>
</div>
`});
}

// ── MELBOURNE PAGE ──
function genMelbourne() {
  return html({
    title: "Melbourne Massage & Wellness Guide | Massage Services For You",
    description: "Explore Melbourne's best massage, spa, and therapy services by suburb. CBD remedial clinics, South Yarra boutique spas, Richmond sports studios, and St Kilda bayside retreats.",
    canonical: "melbourne.html",
    ogImage: "images/hero-melbourne.png",
    children: `
<div class="hero">
  <img src="images/hero-melbourne.png" alt="Melbourne wellness" class="hero-img">
  <div class="hero-overlay"></div>
  <div class="hero-content">
    <div class="container">
      <h1>Melbourne Massage &amp; Wellness Guide</h1>
      <p>Suburb-by-suburb editorial coverage of Melbourne's best massage, spa, and therapy providers — from clinical CBD remedial to St Kilda bayside retreats.</p>
      <div class="btn-group">
        <a href="directory.html?city=Melbourne" class="btn btn-primary">Browse Melbourne Directory</a>
        <a href="article-best-massage-melbourne.html" class="btn btn-ghost-white">Read editorial guide</a>
      </div>
    </div>
  </div>
</div>
<div class="trust-bar">
  <div class="container">
    <div class="trust-bar-inner">
      <span class="trust-item">📍 4 Melbourne suburbs</span>
      <span class="trust-item">💆 ${melListings.length} verified providers</span>
      <span class="trust-item">✅ Editorially reviewed</span>
      <span class="trust-item">📖 Free suburb guides</span>
    </div>
  </div>
</div>
<section class="section">
  <div class="container">
    <div class="text-center section-header">
      <p class="eyebrow">Browse by suburb</p>
      <h2 class="section-title">Melbourne Suburbs</h2>
      <p class="section-lead">Each Melbourne suburb has a distinct wellness character. Choose by what matters most to you — efficiency, atmosphere, value, or occasion.</p>
    </div>
    <div class="grid-2">
      <a href="melbourne-cbd.html" class="city-card">
        <img src="images/suburb-melbourne-cbd.png" alt="Melbourne CBD">
        <div class="city-card-overlay"></div>
        <div class="city-card-body">
          <h3 class="city-card-title">Melbourne CBD</h3>
          <p class="city-card-desc">Clinical remedial clinics, HICAPS-enabled practitioners, and hotel spa facilities for the professional and visiting market.</p>
          <span class="city-card-link">Explore Melbourne CBD →</span>
        </div>
      </a>
      <a href="south-yarra.html" class="city-card">
        <img src="images/suburb-south-yarra.png" alt="South Yarra">
        <div class="city-card-overlay"></div>
        <div class="city-card-body">
          <h3 class="city-card-title">South Yarra</h3>
          <p class="city-card-desc">Premium boutique spas, immaculate treatment rooms, and Melbourne's best couples and occasion wellness experiences.</p>
          <span class="city-card-link">Explore South Yarra →</span>
        </div>
      </a>
      <a href="richmond.html" class="city-card">
        <img src="images/suburb-richmond.png" alt="Richmond">
        <div class="city-card-overlay"></div>
        <div class="city-card-body">
          <h3 class="city-card-title">Richmond</h3>
          <p class="city-card-desc">Outcomes-focused studios, traditional bodywork specialists, and sports recovery practitioners. Melbourne's most active wellness suburb.</p>
          <span class="city-card-link">Explore Richmond →</span>
        </div>
      </a>
      <a href="st-kilda.html" class="city-card">
        <img src="images/suburb-st-kilda.png" alt="St Kilda">
        <div class="city-card-overlay"></div>
        <div class="city-card-body">
          <h3 class="city-card-title">St Kilda</h3>
          <p class="city-card-desc">Character-rich local studios, float therapy and bayside recovery, and Melbourne's most authentic neighbourhood wellness scene.</p>
          <span class="city-card-link">Explore St Kilda →</span>
        </div>
      </a>
    </div>
  </div>
</section>
<div class="section-alt">
  <div class="container">
    <div class="section-header-row">
      <div>
        <p class="eyebrow">${premiumListings.some(l => l.city === 'Melbourne') ? 'Premium and hand-picked' : 'Hand-picked'}</p>
        <h2 class="section-title">Featured Melbourne Practices</h2>
      </div>
      <a href="featured-listings.html" class="view-all">View all featured →</a>
    </div>
    <div class="grid-3">
      ${featured.filter(l => l.city === 'Melbourne').slice(0, 3).map(listingCard).join('\n')}
    </div>
  </div>
</div>
<div class="cta-section">
  <h2>Browse all Melbourne providers</h2>
  <p>${listingCount} verified listings across Melbourne and Sydney, filterable by suburb, category, and price range.</p>
  <a href="directory.html" class="btn btn-white">Open full directory</a>
</div>
`});
}

// ── SYDNEY PAGE ──
function genSydney() {
  return html({
    title: "Sydney Massage & Wellness Guide | Massage Services For You",
    description: "Find the best massage, spa, and therapy services in Sydney by suburb. CBD remedial clinics, Surry Hills traditional studios, Bondi Junction premium wellness, and Parramatta options.",
    canonical: "sydney.html",
    ogImage: "images/hero-sydney.png",
    children: `
<div class="hero">
  <img src="images/hero-sydney.png" alt="Sydney wellness" class="hero-img">
  <div class="hero-overlay"></div>
  <div class="hero-content">
    <div class="container">
      <h1>Sydney Massage &amp; Wellness Guide</h1>
      <p>From Surry Hills heritage terrace studios to Bondi Junction premium wellness — Sydney's best providers by suburb, curated for quality.</p>
      <div class="btn-group">
        <a href="directory.html?city=Sydney" class="btn btn-primary">Browse Sydney Directory</a>
        <a href="article-best-massage-sydney.html" class="btn btn-ghost-white">Read editorial guide</a>
      </div>
    </div>
  </div>
</div>
<div class="trust-bar">
  <div class="container">
    <div class="trust-bar-inner">
      <span class="trust-item">📍 4 Sydney suburbs</span>
      <span class="trust-item">💆 ${sydListings.length} verified providers</span>
      <span class="trust-item">✅ Editorially reviewed</span>
      <span class="trust-item">📖 Free suburb guides</span>
    </div>
  </div>
</div>
<section class="section">
  <div class="container">
    <div class="text-center section-header">
      <p class="eyebrow">Browse by suburb</p>
      <h2 class="section-title">Sydney Suburbs</h2>
      <p class="section-lead">Sydney's wellness market is shaped by geography, clientele, and character. Use these guides to find the right area for your booking.</p>
    </div>
    <div class="grid-2">
      <a href="sydney-cbd.html" class="city-card">
        <img src="images/suburb-sydney-cbd.png" alt="Sydney CBD">
        <div class="city-card-overlay"></div>
        <div class="city-card-body">
          <h3 class="city-card-title">Sydney CBD</h3>
          <p class="city-card-desc">Efficient, clinically precise remedial services for the professional market. Float therapy and allied health integration at its best.</p>
          <span class="city-card-link">Explore Sydney CBD →</span>
        </div>
      </a>
      <a href="surry-hills.html" class="city-card">
        <img src="images/suburb-surry-hills.png" alt="Surry Hills">
        <div class="city-card-overlay"></div>
        <div class="city-card-body">
          <h3 class="city-card-title">Surry Hills</h3>
          <p class="city-card-desc">Sydney's most eclectic wellness precinct — traditional Thai specialists, boutique remedial clinics, and heritage terrace studios.</p>
          <span class="city-card-link">Explore Surry Hills →</span>
        </div>
      </a>
      <a href="bondi-junction.html" class="city-card">
        <img src="images/suburb-bondi-junction.png" alt="Bondi Junction">
        <div class="city-card-overlay"></div>
        <div class="city-card-body">
          <h3 class="city-card-title">Bondi Junction</h3>
          <p class="city-card-desc">Sydney's eastern-suburbs premium wellness hub — polished, comprehensive, and consistently high-quality across all modalities.</p>
          <span class="city-card-link">Explore Bondi Junction →</span>
        </div>
      </a>
      <a href="parramatta.html" class="city-card">
        <img src="images/suburb-parramatta.png" alt="Parramatta">
        <div class="city-card-overlay"></div>
        <div class="city-card-body">
          <h3 class="city-card-title">Parramatta</h3>
          <p class="city-card-desc">Western Sydney's established wellness district — professional, HICAPS-enabled, and accessible for the broader Sydney basin.</p>
          <span class="city-card-link">Explore Parramatta →</span>
        </div>
      </a>
    </div>
  </div>
</section>
<div class="section-alt">
  <div class="container">
    <div class="section-header-row">
      <div>
        <p class="eyebrow">Hand-picked</p>
        <h2 class="section-title">Featured Sydney Practices</h2>
      </div>
      <a href="featured-listings.html" class="view-all">View all featured →</a>
    </div>
    <div class="grid-3">
      ${featured.filter(l => l.city === 'Sydney').slice(0, 3).map(listingCard).join('\n')}
    </div>
  </div>
</div>
<div class="cta-section">
  <h2>Browse all Sydney providers</h2>
  <p>Filter by suburb, treatment type, and price range across our full Sydney directory.</p>
  <a href="directory.html" class="btn btn-white">Open full directory</a>
</div>
`});
}

// ── SUBURB PAGE GENERATOR ──
const SUBURBS = {
  'melbourne-cbd': {
    title: 'Melbourne CBD Massage & Wellness',
    metaDesc: 'Find the best massage and therapy services in Melbourne CBD — from clinical remedial specialists to premium hotel spas catering to office workers and hotel guests.',
    image: 'images/suburb-melbourne-cbd.png',
    city: 'Melbourne',
    intro: 'In the Melbourne CBD, convenience and efficiency drive every wellness decision. This is a market built for the working professional — people who need fast, precise tension relief between meetings, who value outcome over atmosphere, and who expect the booking process to be as frictionless as the treatment itself.',
    sections: [
      { h: 'Who Comes Here', body: 'The CBD wellness market serves two core demographics: office workers managing the physical consequences of desk-bound routines, and hotel guests recovering from long-haul travel or a demanding itinerary. Both groups prioritise results over experience. If you\'re in the CBD for a treatment, you generally know what you need and want it done well and on time.\n\nThis shapes the clinic landscape considerably. The strongest CBD operations are organised, credentialed, and efficient without being impersonal. Many are co-located within commercial buildings and operate appointment-only systems with tight scheduling — they have regulars whose time they respect.' },
      { h: 'What to Expect From CBD Clinics', body: 'Remedial massage is the dominant modality in Melbourne CBD. The concentration of sedentary professional workers creates high demand for treatment of neck and shoulder tension, thoracic postural issues, and stress-related muscular tightening. If you\'re seeking a practitioner for an ongoing physical complaint, the CBD has a deeper pool of formally qualified remedial therapists than most Melbourne suburbs.\n\nHICAPS private health claiming is widely available in CBD clinics — if you hold extras cover, look specifically for providers with this capability. The rebate reduces your out-of-pocket significantly for regular remedial sessions, and HICAPS-enabled clinics are required to employ registered therapists, giving you a reliable credential baseline.\n\nThe hotel spa market also operates strongly in the CBD, particularly in boutique hotels concentrated around Flinders Lane and Collins Street.' },
      { h: 'Finding Good Value', body: 'The CBD\'s competitive density works in your favour as a consumer. Numerous clinics compete for a large professional population, which keeps standards high and prices competitive for the quality on offer. A quality 60-minute remedial session in Melbourne CBD typically runs $90–$130, with boutique hotel spas at the higher end of that range or beyond.\n\nFor people based in the CBD who are booking regularly, establishing a relationship with a single practitioner at a well-regarded remedial clinic is the most efficient approach. Continuity of care matters in remedial massage — a therapist who knows your history, your recurring problem areas, and how you respond to treatment delivers meaningfully better sessions over time.' },
      { h: 'How It Compares to Nearby Areas', body: 'The CBD is the logical choice when convenience, efficiency, and clinical rigour are your primary concerns. If you\'re seeking a more immersive, atmospheric experience — a true sensory retreat — South Yarra or St Kilda provide that in a way the CBD largely doesn\'t. Richmond offers similar clinical quality to the CBD at often more accessible pricing, with the added strength of genuine traditional Thai massage options.\n\nFor visitors and hotel guests spending a limited time in the city, the CBD is the pragmatic choice. For Melbourne residents with flexibility, the inner suburbs often provide comparable quality in more compelling environments.' }
    ],
    related: [{ href: 'south-yarra.html', label: 'South Yarra' }, { href: 'richmond.html', label: 'Richmond' }, { href: 'st-kilda.html', label: 'St Kilda' }]
  },
  'south-yarra': {
    title: 'South Yarra Massage & Wellness',
    metaDesc: 'South Yarra\'s wellness spaces combine serious technique with premium presentation. Discover the best massage, spa, and beauty services in one of Melbourne\'s most refined suburbs.',
    image: 'images/suburb-south-yarra.png',
    city: 'Melbourne',
    intro: 'South Yarra operates at a particular standard. This is Melbourne\'s most style-conscious neighbourhood, and its wellness market reflects that with precision — boutique studios invested in interior design, premium product ranges, and an unhurried pace that the CBD simply doesn\'t have time for.',
    sections: [
      { h: 'The South Yarra Standard', body: 'What distinguishes South Yarra\'s best wellness spaces is not the price or the location but the completeness of the offering. The strongest studios here understand that their clients are paying for an entire experience, not just a treatment — the welcome, the room quality, the linens, the scent, the post-treatment care.\n\nThe suburb attracts a highly experienced wellness consumer. People here have had many good massages. They know the difference between a technically strong treatment and an average one, and they return based on consistent quality, not novelty.' },
      { h: 'Treatment Strengths', body: 'Relaxation and luxury treatments are South Yarra\'s natural strength — hot stone massages, aromatherapy-based full-body sessions, advanced facials combined with relaxation massage, and couples packages where the environment is as deliberate as the technique.\n\nWhat\'s sometimes underestimated about South Yarra is its clinical depth. Several of the better studios have remedial practitioners alongside their relaxation staff. These aren\'t spa-grade remedial treatments — they\'re proper deep tissue and myotherapy sessions delivered in a premium environment.' },
      { h: 'Booking and Pricing', body: 'Expect to pay $110–$160 for quality 60-minute treatments in South Yarra, with premium day spa packages running higher. Weekend booking windows fill quickly — the suburb attracts significant weekend trade from across Melbourne. Book at least a week ahead for Saturday and Sunday slots at well-reviewed venues.\n\nSeveral South Yarra studios offer package deals for regular clients — series bookings at discounted rates. If you find a practitioner you connect with, ask about ongoing arrangements.' },
      { h: 'The Right Context', body: 'South Yarra works best when it\'s the right tool for the right job. For a birthday celebration, anniversary gift, or special occasion that deserves a genuinely beautiful environment — this is unambiguously the right area. For a couples treatment where the shared experience is as important as the physical therapy — South Yarra is Melbourne\'s clearest choice.\n\nFor regular ongoing remedial maintenance on a budget, or if you want maximum technical rigour without the premium environment, Richmond or the CBD may serve you better.' }
    ],
    related: [{ href: 'richmond.html', label: 'Richmond' }, { href: 'melbourne-cbd.html', label: 'Melbourne CBD' }, { href: 'article-south-yarra-vs-richmond.html', label: 'South Yarra vs Richmond' }]
  },
  'richmond': {
    title: 'Richmond Massage & Wellness',
    metaDesc: 'Richmond\'s wellness market is built around performance, recovery, and technique. Find deep tissue specialists, traditional Thai massage studios, and remedial clinics in Melbourne\'s most active suburb.',
    image: 'images/suburb-richmond.png',
    city: 'Melbourne',
    intro: 'Richmond doesn\'t perform wellness — it delivers it. This is Melbourne\'s most physically active inner suburb, and its massage and therapy market reflects that honestly: strong technique, outcomes-focused practitioners, and less investment in theatre than in actual muscular results.',
    sections: [
      { h: 'The Richmond Demographic', body: 'Richmond has an unusually concentrated population of people who use their bodies seriously. Professional athletes, recreational cyclists, gym regulars, personal trainers, and physically demanding tradespeople make up a disproportionate share of the suburb\'s residents and workers.\n\nThe result is a cluster of clinics that are unusually skilled at treating people who know when they\'re receiving good bodywork. Substandard technique doesn\'t survive long in a market where clients are experienced enough to identify it immediately.' },
      { h: 'Traditional Bodywork Studios', body: 'The traditional studios on Church Street and Swan Street are among the best in Melbourne. Several have been operating for over a decade, building loyal client bases almost entirely through word of mouth and consistent quality. The bodywork here is structured, firm, and follows authentic stretching-and-compression sequences that address physical tightness at a depth that Western relaxation massage simply doesn\'t reach.\n\nExpect to pay $65–$90 for a 60–90 minute traditional treatment from an experienced practitioner at a well-regarded Richmond studio — exceptional value for the quality of bodywork.' },
      { h: 'Remedial and Sports Massage', body: 'Richmond\'s remedial clinic landscape is concentrated around practitioners with serious training and allied health associations. Several clinics operate formal partnerships with physiotherapy practices — a signal of clinical credibility that matters if you\'re managing an injury or complex muscular issue.\n\nIf you\'re recovering from a sporting injury, managing chronic postural problems, or working through rehabilitation after surgery, Richmond has a concentration of allied health-affiliated practitioners specifically suited to this kind of structured, ongoing care.' },
      { h: 'Value and Accessibility', body: 'Richmond consistently offers better value than comparable quality in the CBD or South Yarra. Prices are typically $10–$25 lower per session for equivalent clinical quality, which is meaningful for people booking regularly. Parking is more accessible than the CBD, and several major tram routes run directly through the suburb.\n\nFor people who view massage as functional body maintenance — people who book regularly and want consistent, strong results — Richmond is Melbourne\'s most logical home base for wellness services.' }
    ],
    related: [{ href: 'south-yarra.html', label: 'South Yarra' }, { href: 'melbourne-cbd.html', label: 'Melbourne CBD' }, { href: 'article-south-yarra-vs-richmond.html', label: 'South Yarra vs Richmond' }]
  },
  'st-kilda': {
    title: 'St Kilda Massage & Wellness',
    metaDesc: 'St Kilda\'s wellness scene balances local character with genuine quality — from bayside relaxation studios to float therapy and recovery treatments.',
    image: 'images/suburb-st-kilda.png',
    city: 'Melbourne',
    intro: 'St Kilda has an energy that\'s difficult to manufacture. The suburb is simultaneously a local neighbourhood and a visitor destination, and its wellness spaces reflect that dual identity — approachable, atmospheric, and genuinely embedded in the local community.',
    sections: [
      { h: 'Character Over Corporate', body: 'What distinguishes St Kilda\'s wellness market is its authenticity. The studios here haven\'t been designed to a corporate brand brief — they\'ve grown from practitioners who chose this suburb because it suits their ethos. The result is spaces that feel personal, often a little theatrical, and deeply local.\n\nLong-standing studios in St Kilda have built their reputations over years through genuine client relationships. The reviews for these spaces have a warmth and specificity that polished corporate wellness operations rarely attract.' },
      { h: 'What Works Well Here', body: 'Relaxation massage in a genuinely atmospheric setting is St Kilda\'s strong suit. The suburb\'s character lends itself to wellness experiences that feel like a real departure from daily routine — the bayside setting, the neighbourhood energy, the less corporate feel of the spaces all contribute to genuine mental unwinding.\n\nSt Kilda is also one of Melbourne\'s stronger areas for float therapy, infrared sauna, and recovery-focused wellness facilities. Several venues offer combination experiences — float plus massage, sauna plus bodywork — that cater specifically to the active outdoor-lifestyle demographic.' },
      { h: 'Who St Kilda Suits', body: 'St Kilda works for visitors who want to combine wellness with a genuinely interesting Melbourne day — the beach strip, Acland Street, the surrounding neighbourhood. It\'s an excellent area for a full afternoon that includes a quality treatment and a good meal nearby.\n\nFor people seeking cutting-edge clinical precision — the most technically rigorous remedial work — Richmond or the CBD may be stronger choices. But for atmosphere, character, and genuine relaxation in a beautiful setting, St Kilda is hard to beat.' },
      { h: 'Pricing and Booking', body: 'St Kilda\'s pricing sits between Richmond\'s practical value and South Yarra\'s premium positioning — typically $95–$140 for quality 60-minute treatments, depending on the venue and modality. Float therapy is separately priced at $60–$90 per session, with combination packages available.\n\nWeekend slots are competitive, particularly at well-reviewed studios near the beach and on Fitzroy Street. Booking a few days in advance for popular time slots is advisable.' }
    ],
    related: [{ href: 'melbourne-cbd.html', label: 'Melbourne CBD' }, { href: 'south-yarra.html', label: 'South Yarra' }, { href: 'richmond.html', label: 'Richmond' }]
  },
  'sydney-cbd': {
    title: 'Sydney CBD Massage & Wellness',
    metaDesc: 'Sydney CBD wellness services are built for efficiency and clinical precision. Find the best remedial, deep tissue, and premium spa providers in the heart of the city.',
    image: 'images/suburb-sydney-cbd.png',
    city: 'Sydney',
    intro: 'The Sydney CBD wellness market is built around a single premise: professional people with limited time who need effective results. What the city lacks in atmospheric retreat environments, it more than compensates for with a concentration of highly qualified practitioners delivering precise, outcome-focused treatment.',
    sections: [
      { h: 'The CBD Professional Standard', body: 'Sydney CBD clinics operate to a consistently professional standard because their clientele demands it. Corporate workers, hotel guests, and CBD residents who book wellness services have high expectations — they know when they\'re receiving good treatment.\n\nThis creates an environment where clinics must perform consistently or lose clients to the numerous alternatives within easy walking distance. The competitive density of the CBD is a quality driver, and most well-established CBD clinics have been operating for many years with loyal client bases.' },
      { h: 'Dominant Modalities', body: 'Remedial massage is the primary service of Sydney CBD clinics, reflecting the high proportion of desk-bound workers managing postural complaints and accumulated stress. HICAPS claiming is standard at most CBD clinics.\n\nFloat therapy has established a particularly strong presence in Sydney CBD, often combined with other recovery services. Several facilities in the city centre operate float tanks alongside massage and infrared sauna services. Sports massage for the city\'s significant lunchtime running and cycling community is also well-served.' },
      { h: 'Navigating the CBD Market', body: 'The key distinction in the Sydney CBD market is between genuine clinical operations and wellness services operating behind a clinical veneer. Credentials to look for: HICAPS capability, visible practitioner qualifications, specific modality descriptions on websites, and structured intake processes.\n\nFor luxury hotel spa experiences — the Sofitel, Park Hyatt, and Fullerton all operate notable spa facilities — the standard is consistently high. For regular ongoing treatment, the independent clinics in the CBD generally offer better value.' },
      { h: 'Location and Accessibility', body: 'Sydney CBD\'s wellness market is highly walkable from most parts of the city centre. Clusters of clinics can be found around Martin Place, Pitt Street, and the western edge of the CBD near Wynyard. Many are accessible on foot from major commercial buildings, making lunchtime bookings genuinely practical.\n\nFor visitors, the CBD is the most convenient starting point. For Sydney residents in the inner ring, the question is whether the CBD\'s convenience justifies the slightly higher pricing compared to alternatives in Surry Hills or your local area.' }
    ],
    related: [{ href: 'surry-hills.html', label: 'Surry Hills' }, { href: 'bondi-junction.html', label: 'Bondi Junction' }, { href: 'parramatta.html', label: 'Parramatta' }]
  },
  'surry-hills': {
    title: 'Surry Hills Massage & Wellness',
    metaDesc: 'Surry Hills is one of Sydney\'s most diverse wellness precincts — home to traditional Thai studios, modern remedial clinics, and boutique treatment spaces in atmospheric heritage settings.',
    image: 'images/suburb-surry-hills.png',
    city: 'Sydney',
    intro: 'Surry Hills doesn\'t fit a single wellness category — which is precisely what makes it interesting. The suburb\'s eclectic, independent character has produced a wellness landscape that ranges from traditional Thai studios of serious quality to boutique modern clinics housed in beautifully converted terraces.',
    sections: [
      { h: 'Why Surry Hills Stands Out', body: 'Most Sydney wellness precincts have a dominant aesthetic — the CBD is clinical, Bondi Junction is polished, the lower north shore is quietly affluent. Surry Hills is genuinely varied. Within a short walk you can find a heritage-terrace traditional studio, a modern remedial clinic with HICAPS integration, an infrared sauna facility, and a boutique day spa.\n\nThis density and variety gives Surry Hills an unusual advantage: it caters to almost every wellness preference at a price point that doesn\'t demand the Bondi Junction premium.' },
      { h: 'Technique-First Traditional Studios', body: 'Traditional bodywork is one of Surry Hills\' clearest strengths. Several studios in the area have been operating for many years, maintaining their quality and client bases through genuine word-of-mouth. These aren\'t spas with wellness aesthetics — they\'re studios run by practitioners who trained extensively, delivering structured, firm bodywork that follows traditional sequences of stretching and compression.\n\nQuality 60–90 minute sessions at established studios typically cost $70–$95 — accessible for regular ongoing booking.' },
      { h: 'Remedial and Contemporary Wellness', body: 'Surry Hills has a strong remedial massage and myotherapy sector alongside its traditional studios. Several clinics operate from converted terrace buildings that feel nothing like the clinical spaces of the CBD, but are staffed by properly qualified practitioners delivering rigorous treatment.\n\nThe suburb is also home to several boutique wellness facilities that have invested in infrared sauna and contrast therapy infrastructure.' },
      { h: 'The Environment', body: 'Surry Hills is one of Sydney\'s most liveable and walkable neighbourhoods — dense, interesting, and full of excellent dining and hospitality. Combining a wellness booking with a lunch or dinner in the area makes a treatment feel like a complete afternoon.\n\nFor people based in the CBD, Surry Hills is a short walk or brief Uber, making it easily accessible for non-office-hour bookings.' }
    ],
    related: [{ href: 'bondi-junction.html', label: 'Bondi Junction' }, { href: 'sydney-cbd.html', label: 'Sydney CBD' }, { href: 'article-bondi-junction-vs-surry-hills.html', label: 'Bondi Junction vs Surry Hills' }]
  },
  'bondi-junction': {
    title: 'Bondi Junction Massage & Wellness',
    metaDesc: 'Bondi Junction is Sydney\'s premium eastern-suburbs wellness hub — offering consistently high-quality massage, spa, and beauty services for a discerning local clientele.',
    image: 'images/suburb-bondi-junction.png',
    city: 'Sydney',
    intro: 'Bondi Junction functions as the commercial and wellness anchor for Sydney\'s affluent eastern suburbs. The clinics and studios here have been shaped by a demanding, experienced local clientele who treat wellness as an integrated part of their lifestyle — and the quality floor reflects that expectation precisely.',
    sections: [
      { h: 'The Eastern Standard', body: 'Bondi Junction\'s wellness market operates at a consistently premium level because the local demographic demands it. Eastern suburbs residents are among Sydney\'s most experienced wellness consumers — they book regularly, they\'ve tried many providers, and they know the difference between an average treatment and an excellent one. Clinics that don\'t maintain a high standard lose these clients quickly.\n\nThe result is a market where even mid-range Bondi Junction options outperform comparable price points in most other Sydney areas.' },
      { h: 'What\'s Available', body: 'Bondi Junction offers a comprehensive treatment menu across all major modalities. Relaxation, deep tissue, remedial, and couples massage are all well-represented. Beauty treatments — advanced facials, body wraps, aesthetic treatments — are frequently integrated into the same spaces, allowing for comprehensive wellness visits combining body and skin treatments.\n\nThe infrastructure investment at Bondi Junction wellness venues tends to be higher than most Sydney suburbs — treatment rooms are properly fitted out, heated, and maintained.' },
      { h: 'Couples and Gift Bookings', body: 'Bondi Junction is Sydney\'s clearest choice for couples treatments and gift-oriented wellness experiences. The eastern suburbs client base has a high appetite for occasion-based wellness, and clinics here have invested accordingly in their couples suite infrastructure and packages.\n\nHigh-quality gift vouchers are readily available across Bondi Junction providers. For a first-time recipient who hasn\'t experienced premium massage, the Bondi Junction environment is ideal — the quality floor is high enough to guarantee a positive first impression.' },
      { h: 'Value Considerations', body: 'Bondi Junction commands a price premium relative to comparable quality elsewhere in Sydney. A 60-minute treatment in this area typically runs $120–$160. For regular ongoing booking, Surry Hills or Parramatta offer equivalent clinical quality at more accessible pricing.\n\nThe Bondi Junction premium is justified when the occasion demands it — when environment, presentation, and the total experience are part of the point. For pure clinical outcome at the best price, look elsewhere.' }
    ],
    related: [{ href: 'surry-hills.html', label: 'Surry Hills' }, { href: 'sydney-cbd.html', label: 'Sydney CBD' }, { href: 'article-bondi-junction-vs-surry-hills.html', label: 'Bondi Junction vs Surry Hills' }]
  },
  'parramatta': {
    title: 'Parramatta Massage & Wellness',
    metaDesc: 'Parramatta\'s wellness market serves western Sydney with professional, allied health-integrated massage and therapy services at accessible pricing.',
    image: 'images/suburb-parramatta.png',
    city: 'Sydney',
    intro: 'Parramatta has grown significantly as a wellness destination over the past decade, reflecting its broader commercial maturation as western Sydney\'s primary business district. The clinics here are substantive, professionally operated, and deeply embedded in the local professional and residential community.',
    sections: [
      { h: 'Western Sydney\'s Wellness Centre', body: 'If you work or live in western Sydney, Parramatta offers city-standard quality that used to require a cross-city journey. Allied health integration is strong here — many clinics operate with HICAPS and are accustomed to treating patients as part of broader healthcare management plans, not merely as wellness consumers.\n\nThe concentration of professional workers, retail, and hospitality infrastructure in Parramatta has created a self-sustaining wellness precinct that no longer feels like a compromise compared to the inner city.' },
      { h: 'What to Look For', body: 'Remedial massage and allied health-adjacent services dominate the Parramatta market. For residents and workers managing specific physical complaints — sports injuries, occupational posture problems, chronic tension — the suburb offers serious clinical capability at accessible pricing.\n\nLook for clinics with specific modality descriptions, visible practitioner qualifications, and HICAPS facilities. These markers reliably distinguish properly qualified practitioners from generalist providers.' },
      { h: 'Value Proposition', body: 'Pricing in Parramatta tends to be more accessible than the eastern suburbs for equivalent clinical quality. A quality 60-minute remedial session runs $85–$115, which is meaningfully less than Bondi Junction or the inner-city equivalent. For regular ongoing treatment, this difference compounds significantly.\n\nFor western Sydney residents, Parramatta\'s combination of genuine clinical quality, accessible pricing, and proximity makes it an obvious first choice for massage and wellness services.' },
      { h: 'Booking and Accessibility', body: 'Parramatta is well-serviced by train, bus, and road — the Parramatta CBD precinct is compact and walkable from major transport connections. Most clinics operate extended hours to cater to the professional commuter market, with early morning and early evening slots available.\n\nWeekend booking availability is generally more accessible in Parramatta than in the inner-city or eastern suburbs, making it a practical choice for those who prefer to book at short notice.' }
    ],
    related: [{ href: 'surry-hills.html', label: 'Surry Hills' }, { href: 'bondi-junction.html', label: 'Bondi Junction' }, { href: 'sydney-cbd.html', label: 'Sydney CBD' }]
  }
};

function genSuburb(slug, s) {
  const suburbData = listings.filter(l => {
    const lSlug = l.suburb.toLowerCase().replace(/\s+/g, '-').replace(/&/g, 'and');
    return lSlug === slug || l.suburb === s.title.replace(' Massage & Wellness', '');
  });
  const cityPage = s.city === 'Melbourne' ? 'melbourne.html' : 'sydney.html';
  const cityLabel = s.city;

  const sectionsHtml = s.sections.map(sec => `
    <div class="suburb-section">
      <h2>${sec.h}</h2>
      ${sec.body.split('\n\n').map(p => `<p>${p}</p>`).join('')}
    </div>`).join('');

  const relatedLinks = s.related.map(r => `<a href="${r.href}" class="btn btn-outline btn-sm">${r.label}</a>`).join('');

  return html({
    title: `${s.title} | Massage Services For You`,
    description: s.metaDesc,
    canonical: `${slug}.html`,
    ogImage: s.image,
    children: `
<div class="suburb-hero">
  <img src="${s.image}" alt="${s.title}">
  <div class="suburb-hero-overlay"></div>
  <div class="suburb-hero-content">
    <div class="container">
      <div class="breadcrumb">
        <a href="index.html">Home</a>
        <span class="breadcrumb-sep">›</span>
        <a href="${cityPage}">${cityLabel}</a>
        <span class="breadcrumb-sep">›</span>
        <span>${s.title.replace(' Massage & Wellness', '')}</span>
      </div>
      <h1>${s.title}</h1>
    </div>
  </div>
</div>

<section class="section">
  <div class="container">
    <div class="two-col-content">
      <div>
        <p class="content-intro">${s.intro}</p>
        <hr class="divider">
        <div class="suburb-sections">${sectionsHtml}</div>
      </div>
      <aside class="sidebar">
        <div class="sidebar-card">
          <h3>Browse ${s.title.replace(' Massage & Wellness', '')} Providers</h3>
          <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:1rem">${suburbData.length} listed providers in this area.</p>
          <a href="directory.html" class="btn btn-primary btn-sm" style="width:100%;justify-content:center">Open Directory</a>
        </div>
        <div class="sidebar-card">
          <h3>Related Guides</h3>
          <div style="display:flex;flex-direction:column;gap:0.4rem">${relatedLinks}</div>
        </div>
        <div class="sidebar-card">
          <h3>List Your Practice</h3>
          <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:1rem">Reach clients in ${s.title.replace(' Massage & Wellness', '')} who are actively searching for wellness services.</p>
          <a href="advertise.html" class="btn btn-outline btn-sm" style="width:100%;justify-content:center">Learn About Listings</a>
        </div>
      </aside>
    </div>
  </div>
</section>

${suburbData.length > 0 ? `
<div class="section-alt">
  <div class="container">
    <div class="section-header-row">
      <div>
        <p class="eyebrow">Local providers</p>
        <h2 class="section-title">${s.title.replace(' Massage & Wellness', '')} Listings</h2>
        <p class="section-lead">${suburbData.length} verified providers in this area.</p>
      </div>
      <a href="directory.html" class="view-all">View all providers →</a>
    </div>
    <div class="grid-3">
      ${suburbData.slice(0, 9).map(listingCard).join('\n')}
    </div>
    ${suburbData.length > 9 ? `<div class="text-center mt-3"><a href="directory.html" class="btn btn-outline">View all ${suburbData.length} providers</a></div>` : ''}
  </div>
</div>` : ''}

<div class="cta-section">
  <h2>Find your ideal provider in ${s.title.replace(' Massage & Wellness', '')}</h2>
  <p>Browse and filter ${listingCount} verified listings across Melbourne and Sydney, or submit your practice for consideration.</p>
  <div class="btn-group" style="justify-content:center">
    <a href="directory.html" class="btn btn-white">Browse Directory</a>
    <a href="advertise.html" class="btn btn-ghost-white">List Your Practice</a>
  </div>
</div>
`});
}

// ── ARTICLES ──
const ARTICLES = {
  'best-massage-melbourne': {
    title: 'Best Massage in Melbourne: How to Compare Quality, Atmosphere, and Value',
    desc: 'Melbourne\'s wellness market is fragmented by suburb and style. Here\'s how to find the right provider — whether you need clinical remedial work or a premium sensory retreat.',
    image: 'images/article-best-massage-melbourne.png',
    body: `<p class="lead">Melbourne's wellness market is deeply fragmented. What constitutes the "best" massage depends entirely on whether you are seeking acute pain relief in the CBD or an atmospheric, sensory escape south of the river. The city rewards specificity.</p>
<h2>The CBD: Efficiency as a Virtue</h2>
<p>In the heart of Melbourne, the focus is efficiency. The best practitioners here operate out of sleek, clinical rooms — often hidden within multi-story office buildings or boutique hotels — and specialise in rapid tension release for corporate workers. If you value precise, outcome-driven remedial work and your calendar is tight, the CBD is unparalleled.</p>
<p>Look for clinics that prominently advertise HICAPS claiming and Allied Health Medicare support. This signals formal credentialing — you're dealing with registered remedial therapists who hold proper qualifications, not generalist masseurs working under a loose banner. In a market as varied as Melbourne CBD, this distinction matters significantly.</p>
<h2>Inner South: South Yarra and the Sensory Standard</h2>
<p>South Yarra operates at a different register entirely. The "best" in this area means immaculate interior design, premium essential oils, heated stones, and an unhurried pace. You are paying for the environment as much as the technique — and there's nothing wrong with that, provided you understand the difference going in.</p>
<p>South Yarra's wellness spaces tend to be independently owned boutique operations. The better ones quietly exceed their price point by combining serious technique with premium presentation. The weaker ones rely entirely on aesthetics to justify pricing. The tell is always in the consultation — a high-quality South Yarra therapist will ask you specific questions before you lie down, not just ask how firm you want the pressure.</p>
<h2>Richmond: Outcomes Over Atmosphere</h2>
<p>Richmond's approach to massage is distinctly pragmatic. The suburb has a dense, active demographic — professional athletes, recreational cyclists, gym-going professionals, and physically demanding tradespeople. The clinics that have survived here reflect this. They're less concerned with soft lighting and more focused on actual muscular repair.</p>
<p>The traditional studios along Swan Street and Church Street represent some of the most consistent strong-pressure bodywork in Melbourne. These studios operate with genuine technique-first philosophies, often staffed by practitioners who trained extensively. If you want firm, effective, structured bodywork without paying premium spa prices, this is where to go.</p>
<h2>St Kilda: Character and Locality</h2>
<p>St Kilda has an energy that's difficult to replicate. The wellness spaces here tend to mirror the suburb's character — approachable, a little theatrical, and genuinely local. You'll find long-standing studios whose practitioners have built genuine community relationships, and whose reviews read with a warmth that the more corporate CBD spaces don't attract.</p>
<p>St Kilda is also one of the better areas to find quality float therapy and contrast treatment facilities. For visitors looking for a full recovery or relaxation ritual, this makes St Kilda a genuinely complete wellness destination.</p>
<h2>What to Look For, Regardless of Suburb</h2>
<p>When comparing providers anywhere in Melbourne, look for specific practitioner credentials rather than vague spa language. A high-quality clinic will explicitly list the modalities their therapists are trained in — Myotherapy, Advanced Diploma of Remedial Massage, Cert IV in Massage Therapy.</p>
<p>Pricing alone is a poor indicator of quality in Melbourne. There are exceptional practitioners working from modest shared premises in Richmond at $90 per hour, and average therapists charging $180 in South Yarra boutique studios. The better signals are specificity of treatment descriptions, visible qualifications, and the tone of client reviews.</p>
<div class="article-callout">
  <h3>Quick Reference: Melbourne Suburbs by Need</h3>
  <ul>
    <li><strong>Remedial / clinical outcome:</strong> Melbourne CBD, Richmond</li>
    <li><strong>Premium spa experience / gifts:</strong> South Yarra</li>
    <li><strong>Atmosphere and community feel:</strong> St Kilda</li>
    <li><strong>Float therapy / recovery rituals:</strong> St Kilda, Melbourne CBD</li>
  </ul>
</div>
<p>Melbourne has more than enough quality to satisfy whatever standard you set. The task is matching your actual need to the right suburb, provider type, and practitioner profile. Spend five minutes clarifying what you want before you book, and the Melbourne wellness market will reward you with an excellent result.</p>`
  },
  'best-massage-sydney': {
    title: 'Best Massage in Sydney: What Locals and Visitors Usually Prioritise',
    desc: 'Sydney\'s wellness market spans luxury east-side spas, clinical CBD centres, and eclectic inner-city studios. Here\'s how to navigate it effectively.',
    image: 'images/article-best-massage-sydney.png',
    body: `<p class="lead">Sydney's wellness sector is as fast-paced and varied as the city itself. Finding the right provider requires navigating a mix of high-end luxury spas, clinical allied health centres, traditional studios, and boutique urban retreats — often within a few kilometres of each other.</p>
<h2>How Geography Shapes the Sydney Market</h2>
<p>Sydney's geography does more to define its wellness offering than almost any other Australian city. The premium east — Bondi Junction, Paddington, Double Bay — operates with a premium lifestyle mindset where massage is treated as routine personal maintenance rather than an occasional luxury.</p>
<p>The CBD occupies a different register. It functions as a high-efficiency wellness precinct where quick, clinically effective remedial sessions service the CBD's professional population. Float therapy and infrared sauna facilities have also established a strong presence here.</p>
<p>The inner city — Surry Hills, Newtown, Chippendale — provides a third distinct environment: creative, eclectic, and often unexpectedly rigorous in terms of technique. Some of Sydney's most committed traditional massage practitioners operate from studios in these neighbourhoods.</p>
<h2>Sydney CBD: Professional and Purposeful</h2>
<p>Booking in the Sydney CBD is a straightforward proposition if your primary need is effective tension management. The concentration of professional demand means clinics here are highly organised, reliable about timing, and accustomed to treating specific complaints efficiently.</p>
<h2>Surry Hills: Variety Without the Premium</h2>
<p>Surry Hills is where Sydney's wellness market gets genuinely interesting. The neighbourhood hosts an unusually diverse mix of high-quality studios — traditional massage operated by experienced practitioners, boutique infrared sauna and wellness facilities, and contemporary remedial clinics housed in renovated terraces.</p>
<p>Price points here tend to be more accessible than the eastern suburbs without any significant drop in quality. The competitive density of Surry Hills means providers work harder to maintain standards.</p>
<h2>Bondi Junction: The Eastern Standard</h2>
<p>Bondi Junction acts as the commercial anchor for Sydney's affluent east. The massage and beauty clinics here reflect this positioning, offering highly polished, comprehensive wellness experiences. The quality floor here is consistently high — clinics that fall below that standard don't survive the demanding local market.</p>
<h2>Parramatta: Western Sydney's Reliable Option</h2>
<p>Parramatta has grown significantly as a wellness destination over the past decade. Allied health integration is strong here — many clinics operate with HICAPS and are accustomed to treating patients as part of broader healthcare management plans.</p>
<div class="article-callout">
  <h3>Sydney at a Glance</h3>
  <ul>
    <li><strong>Clinical remedial / sports recovery:</strong> Sydney CBD, Parramatta</li>
    <li><strong>Premium lifestyle wellness:</strong> Bondi Junction</li>
    <li><strong>Traditional massage / value-quality mix:</strong> Surry Hills</li>
    <li><strong>Accessible western-Sydney option:</strong> Parramatta</li>
  </ul>
</div>
<p>Prioritise what you actually need: structural repair or mental unwinding. For the former, seek out clinics in the CBD or Parramatta with HICAPS facilities. For the latter, the dedicated relaxation spaces in Surry Hills or the luxury facilities in the eastern suburbs will serve you better.</p>`
  },
  'south-yarra-vs-richmond': {
    title: 'South Yarra vs Richmond for Massage Services: Which Area Suits What Kind of Booking',
    desc: 'Two of Melbourne\'s most distinct wellness markets, separated by the Yarra River. Here\'s how to choose between South Yarra\'s refined experience and Richmond\'s practical strength.',
    image: 'images/article-south-yarra-vs-richmond.png',
    body: `<p class="lead">Separated only by the Yarra River and Punt Road, Richmond and South Yarra represent two entirely different approaches to wellness and physical therapy. Which one suits your booking depends less on price and more on what you're actually trying to achieve.</p>
<h2>Richmond: Practicality and Performance</h2>
<p>Richmond is the heartland of Melbourne's active, sporting demographic. The suburb houses an unusually concentrated community of professional and recreational athletes — AFL players, cyclists, personal trainers, and runners — alongside a large residential population that works physically demanding jobs.</p>
<p>The dominant services in Richmond are deep tissue, sports recovery, and traditional massage. The clinics are straightforward and outcomes-focused. You won't always find elaborate fit-outs or extensive retail product displays — what you'll find is strong technique, efficient scheduling, and practitioners who are accustomed to working with high-demand physical complaints.</p>
<p>The traditional studios on Church Street and Swan Street deserve specific attention. Several of these have been operating for well over a decade, with consistent client bases built almost entirely on word of mouth. The bodywork here is firm, structured, and follows traditional stretching and compression sequences that genuinely address physical tightness.</p>
<h2>South Yarra: Aesthetics and Refinement</h2>
<p>South Yarra operates at a markedly different register. The suburb is Melbourne's most style-conscious, with a retail and dining environment that consistently attracts premium operators. The wellness spaces here reflect that context — they invest heavily in interior design, ambient atmosphere, and premium products.</p>
<p>The better South Yarra clinics are genuinely exceptional in terms of total experience. They understand that their clients are paying for a complete offering — immaculate rooms, warm professional welcome, high-quality oils and linens, thoughtful post-treatment elements like herbal teas and quiet recovery spaces.</p>
<h2>The Pricing Comparison</h2>
<p>There is a meaningful price differential between the two suburbs. South Yarra operates at a premium — a 60-minute treatment will typically run $10–$30 more than an equivalent quality treatment in Richmond. For regular ongoing bookings, that differential becomes significant.</p>
<p>Richmond's traditional studios represent some of the best value-per-quality in Melbourne. A 90-minute full-body session from an experienced practitioner at a well-reviewed Richmond studio can cost $70–$90, which is exceptional value for that quality of bodywork.</p>
<div class="article-callout">
  <h3>At a Glance</h3>
  <div class="callout-grid">
    <div>
      <p><strong>Richmond</strong></p>
      <ul><li>Strong technique focus</li><li>Traditional bodywork specialists</li><li>Sports and remedial</li><li>Better value pricing</li><li>Allied health integration</li></ul>
    </div>
    <div>
      <p><strong>South Yarra</strong></p>
      <ul><li>Premium environments</li><li>Full sensory experience</li><li>Ideal for gifts and occasions</li><li>High presentation standard</li><li>Strong couples offerings</li></ul>
    </div>
  </div>
</div>
<p>Both areas are excellent representations of Melbourne's broader wellness quality. <strong>Choose Richmond</strong> when you view massage as bodily maintenance and require strong, effective technique. <strong>Choose South Yarra</strong> when you want to feel pampered or are booking a gift or couples treatment where atmosphere is as important as therapy.</p>`
  },
  'bondi-junction-vs-surry-hills': {
    title: 'Bondi Junction vs Surry Hills for Massage and Beauty Treatments',
    desc: 'Two of Sydney\'s most active wellness precincts offer distinct experiences. Here\'s what separates them, and which suits your booking.',
    image: 'images/article-bondi-junction-vs-surry-hills.png',
    body: `<p class="lead">Two of Sydney's most prominent wellness hubs offer distinct experiences separated by geography, character, and clientele. Understanding what makes Bondi Junction and Surry Hills different ensures you book the right environment for your needs.</p>
<h2>Bondi Junction: The Premium Wellness Anchor</h2>
<p>Bondi Junction functions as the commercial centre for Sydney's affluent eastern suburbs. The clinics and studios here reflect that positioning precisely. Spaces are bright, architecturally designed, and comprehensively stocked — offering premium massage alongside aesthetic treatments, advanced skincare, and wellness packages that combine multiple modalities in a single visit.</p>
<p>The standard here is genuinely high across the board. Because the local clientele treats wellness as a regular line item rather than an occasional luxury, Bondi Junction clinics are held to a consistent professional standard. Weak operators don't survive in a market this demanding.</p>
<h2>Surry Hills: Urban, Atmospheric, and Eclectic</h2>
<p>Surry Hills provides a markedly different experience. The suburb's character — creative, independent, slightly counterculture — has shaped its wellness offering into something more eclectic and varied. The best spaces here often occupy heritage terrace buildings or warehouse conversions, creating intimate, moody environments that feel genuinely different from the bright, modern clinics of the eastern suburbs.</p>
<p>Quality traditional massage is a particular strength of Surry Hills. Several studios here have been operating for years, building loyal followings among residents and workers in the inner city. The bodywork is rigorous, the practitioners are experienced, and the pricing is more accessible than the eastern suburbs.</p>
<h2>The Practical Differences</h2>
<p><strong>Accessibility:</strong> Surry Hills is more centrally located, easily accessible from the CBD and inner-west. Bondi Junction requires a brief train or bus journey from the CBD but is easy from the eastern suburbs.</p>
<p><strong>Pricing:</strong> Surry Hills offers better value across the board. For equivalent technique quality, you'll typically pay 10–20% less in Surry Hills than in Bondi Junction.</p>
<p><strong>Atmosphere:</strong> Bondi Junction is brighter, more polished, and more consistently professional in presentation. Surry Hills is more characterful, capable of offering genuinely atmospheric and memorable wellness experiences.</p>
<div class="article-callout">
  <h3>Summary Comparison</h3>
  <div class="callout-grid">
    <div>
      <p><strong>Bondi Junction</strong></p>
      <ul><li>Premium, modern environments</li><li>Comprehensive treatment menus</li><li>High baseline quality</li><li>Strong for gifts and occasions</li></ul>
    </div>
    <div>
      <p><strong>Surry Hills</strong></p>
      <ul><li>Traditional massage specialists</li><li>Eclectic, atmospheric venues</li><li>Better value pricing</li><li>High specialist diversity</li></ul>
    </div>
  </div>
</div>
<p>Choose <strong>Bondi Junction</strong> for a polished, comprehensive experience — particularly for luxury spa treatments, gift bookings, or when presentation and environment are important. Choose <strong>Surry Hills</strong> when you want the best traditional massage in Sydney, are looking for specific specialists who prioritise technique, or want more value from your booking.</p>`
  },
  'first-massage-appointment-guide': {
    title: 'What to Expect From a First Massage Appointment',
    desc: 'A practical, straightforward guide to your first professional massage appointment — what happens before, during, and after, and how to get the most from it.',
    image: 'images/category-relaxation.png',
    body: `<p class="lead">Booking a professional massage for the first time can feel uncertain. The protocols differ from what television or popular culture suggests, and not knowing what to expect can create unnecessary tension before you even arrive. Here's a clear, practical account of how a professional appointment works.</p>
<h2>Before You Arrive</h2>
<p>The first decision most people get wrong is which treatment to book. When you're unsure, call the clinic before booking. Describe your primary reason for coming — tired and stressed, specific shoulder pain, recovering from a run, wants a complete sensory wind-down — and let them recommend the appropriate modality. Most professional clinics handle this kind of inquiry routinely.</p>
<p>Avoid eating a heavy meal in the 60–90 minutes before your appointment. A light meal an hour or two before is entirely fine. Arrive 10 minutes early — a professional clinic will require you to complete a brief intake form before your session.</p>
<h2>The Initial Consultation</h2>
<p>Your therapist will review the intake form with you briefly before you begin. A competent therapist will ask specific questions: What brings you in today? Have you had massage before? Are there any areas you'd like us to avoid or focus on?</p>
<p>This is the moment to be specific. "I've had some tension around my right shoulder blade for three weeks" is far more useful than "just a general massage, I suppose." The more precise your communication here, the more tailored and effective the treatment will be.</p>
<h2>Undressing and Privacy Protocols</h2>
<p>Your therapist will leave the room entirely while you undress. Professional draping — the use of sheets or towels to cover areas not being worked on — is an industry standard. You will remain covered throughout the treatment, with only the specific body part being worked on at any moment exposed.</p>
<h2>During the Treatment</h2>
<p>Communication is the single most important thing during your session. Most first-time clients stay silent through discomfort they shouldn't. Speak up immediately if the pressure needs adjusting, if an area feels unexpectedly tender, or if anything doesn't feel right. Therapists genuinely want this feedback.</p>
<h2>After the Treatment</h2>
<p>Allow yourself a few minutes to come around before getting up. After a full relaxation or deep tissue session, your parasympathetic nervous system has been significantly activated — standing up quickly can cause brief lightheadedness. Drink more water than usual for the remainder of the day.</p>
<p>Some mild soreness over the 24–48 hours following a deep tissue session is entirely normal. This is not an indicator that something went wrong; it's a sign that the treatment reached the depth it was meant to.</p>
<h2>What Makes a Good First Experience</h2>
<p>The clinics that consistently produce excellent first-appointment experiences share a few characteristics: a clean, straightforward intake process; a therapist who asks genuine questions before beginning; clear communication during the treatment; and professional, unhurried handling of the entire session from welcome to departure.</p>
<p>If you leave unsure whether the pressure was right, whether the therapist actually listened to your concerns, or whether you received what you came in for, that is valuable information. A good therapist and a well-run clinic should make you want to rebook.</p>`
  },
  'deep-tissue-vs-relaxation': {
    title: 'Deep Tissue vs Relaxation Massage: Which One Suits Your Week',
    desc: 'The most common booking mistake is choosing the wrong massage type for your current state. Here\'s a clear guide to understanding the difference.',
    image: 'images/category-deep-tissue.png',
    body: `<p class="lead">The most common mistake clients make is booking the wrong modality for their current physical and mental state. Deep tissue and relaxation massages serve entirely different purposes, and treating them as interchangeable often produces a frustrating experience with neither objective fully met.</p>
<h2>Relaxation Massage: What It Actually Is</h2>
<p>Relaxation massage involves long, flowing, gliding strokes combined with gentle kneading and rhythmic compressions. The pressure ranges from light to medium. The defining characteristic is its continuous, uninterrupted rhythm, which is specifically designed to activate the parasympathetic nervous system — the part of your autonomic nervous system responsible for rest, recovery, and stress reduction.</p>
<p>The primary goal of a relaxation session is nervous system regulation. It is designed to lower cortisol, reduce mental stress, slow heart rate, and promote a state of deep physical calm. It is not designed to fix chronic muscular tightness or break down adhesions in connective tissue.</p>
<h2>Deep Tissue Massage: Purpose and Reality</h2>
<p>Deep tissue work targets the inner layers of muscles and connective tissue (fascia). The therapist uses slower, more deliberate strokes and sustained, targeted pressure — often using elbows, forearms, and thumbs rather than palms — to reach muscle groups that sit below the superficial layer.</p>
<p>Deep tissue can be slightly uncomfortable, particularly in areas of genuine tightness. It should never be agonising. If you are tensing against the pressure or wincing consistently through the treatment, the therapist is applying too much force, and you should say so immediately.</p>
<h2>Understanding When Each Applies</h2>
<p>If you've had a physically demanding week, you're carrying obvious muscular tightness in specific areas, and you feel resilient enough to handle firm pressure — choose deep tissue. The result is genuine structural relief.</p>
<p>If you're mentally and emotionally depleted, feel physically fragile or hypersensitive, haven't slept well, or are coming off a period of intense life stress — choose relaxation massage. Your body's nervous system doesn't need assault right now; it needs sustained, gentle activation of its rest-and-repair response.</p>
<h2>The Common Mistakes</h2>
<p>Booking deep tissue because it "sounds more serious" when what you actually need is nervous system rest. Deep tissue applied to an already-depleted system often feels harsh and irritating rather than relieving.</p>
<p>Booking relaxation massage for a genuine structural problem — a frozen shoulder, a persistent lower-back complaint, tension headaches driven by chronic neck tightness. Relaxation will temporarily reduce the sensation of these issues without addressing their source.</p>
<div class="article-callout">
  <h3>Quick Decision Guide</h3>
  <div class="callout-grid">
    <div>
      <p><strong>Choose Relaxation when:</strong></p>
      <ul><li>Mentally exhausted</li><li>High-stress, depleted period</li><li>Poor sleep, fragile nervous system</li><li>Gift or occasion booking</li><li>First massage, uncertain preference</li></ul>
    </div>
    <div>
      <p><strong>Choose Deep Tissue when:</strong></p>
      <ul><li>Specific muscular tightness</li><li>Post-training recovery</li><li>Desk posture complaints</li><li>Chronic tension spots</li><li>Injury rehabilitation</li></ul>
    </div>
  </div>
</div>`
  },
  'how-often-massage': {
    title: 'How Often Should You Get a Massage? A Practical Guide',
    desc: 'The right frequency for massage depends on your goals — whether therapeutic, maintenance, or stress management. Here\'s how to think about scheduling.',
    image: 'images/category-remedial.png',
    body: `<p class="lead">One of the most common questions people ask after a positive first session is how often they should return. The answer depends entirely on what you're trying to achieve — and there's no single correct schedule that applies universally.</p>
<h2>For Acute Issues: Start Intensive, Then Taper</h2>
<p>If you're dealing with a specific complaint — a frozen shoulder, a recurring lower back problem, acute neck tension from an injury or whiplash — you'll get the best results from a more intensive initial period. Most qualified remedial therapists will recommend booking two to three times in the first few weeks, then tapering to fortnightly and eventually monthly as the issue resolves.</p>
<p>Treat your first few sessions with a quality remedial therapist as diagnostic. They should be assessing, adjusting, and tracking progress. A practitioner who gives you the identical treatment every session, regardless of how you respond, isn't doing the work properly.</p>
<h2>For Maintenance and General Wellbeing</h2>
<p>If you don't have a specific acute issue but value massage as a tool for ongoing physical maintenance and stress management, a monthly or six-weekly cadence is broadly appropriate for most working professionals.</p>
<p>Monthly sessions work well for people who maintain other regular physical activity — gym training, running, cycling — and use massage as a recovery and reset tool alongside those activities. The sessions don't need to be long; a focused 45-to-60-minute session targeting known problem areas is more efficient than a generic two-hour treatment.</p>
<h2>For High-Volume Athletes and Physical Workers</h2>
<p>If you're training seriously for an event, working in a physically demanding role, or managing the cumulative toll of high-volume exercise, the optimal frequency shifts upward significantly. Fortnightly sessions are common among competitive athletes during training blocks, with weekly sessions during peak training periods.</p>
<p>The specific modality matters here too. Deep tissue and sports massage are the appropriate tools for athletic recovery, not relaxation massage. The goal is accelerating muscular repair and maintaining range of motion, not nervous system rest.</p>
<h2>For Stress and Mental Health Management</h2>
<p>If your primary motivation for massage is managing mental stress — whether work-related pressure, life circumstances, or as part of broader mental health management — the evidence supports more frequent booking. Even a monthly relaxation session has measurable effects on cortisol levels and parasympathetic nervous system function.</p>
<p>For people using massage as a legitimate tool in managing anxiety or chronic stress, fortnightly booking tends to produce more consistent psychological benefit than monthly. The regularity matters as much as the frequency — a reliable rhythm signals to your nervous system that recovery time is a structured part of your schedule.</p>
<div class="article-callout">
  <h3>Recommended Starting Frequencies</h3>
  <ul>
    <li><strong>Acute injury or specific complaint:</strong> Weekly for 3–4 weeks, then reassess</li>
    <li><strong>General maintenance / active professional:</strong> Monthly or 6-weekly</li>
    <li><strong>High-volume training / physical work:</strong> Fortnightly to weekly</li>
    <li><strong>Stress management / mental health:</strong> Fortnightly</li>
    <li><strong>Occasional relaxation:</strong> As desired — no minimum requirement</li>
  </ul>
</div>
<p>The best frequency is the one you'll actually maintain. A realistic monthly schedule that you keep is far more valuable than an ambitious weekly plan that you abandon after two sessions. Find a cadence that fits your budget and schedule, commit to it for six weeks, and assess the difference.</p>`
  },
  'choosing-a-provider': {
    title: 'How to Choose a Massage Provider: What Actually Matters',
    desc: 'Beyond price and location, there are specific signals that distinguish quality massage practitioners from mediocre ones. Here\'s what to actually look for.',
    image: 'images/category-luxury-spa.png',
    body: `<p class="lead">Choosing a massage provider involves more than picking the closest option or the one with the most Google reviews. There are specific, reliable signals that distinguish quality practitioners from average ones — and none of them require you to have any particular expertise in massage therapy.</p>
<h2>Credentials and Qualifications</h2>
<p>The most reliable starting point is practitioner qualifications. In Australia, there's no universal licensing requirement for massage therapy, which means the range of qualifications in the market is extraordinarily wide — from weekend-course certificates to four-year advanced diplomas.</p>
<p>Look for: Advanced Diploma of Remedial Massage, Bachelor of Health Science (Massage Therapy), Cert IV in Massage Therapy, or registered Myotherapy qualifications. These represent genuine formal training. If a clinic's website makes no reference to specific qualifications and relies entirely on experience language ("15 years in the industry"), probe further before booking.</p>
<h2>HICAPS and Private Health Integration</h2>
<p>For remedial massage specifically, HICAPS integration is a meaningful credential signal. HICAPS-enabled clinics are required by health funds to employ properly qualified practitioners with registered credentials. A clinic that accepts private health fund rebates has, by definition, met a professional standard that unregistered providers haven't.</p>
<p>If you hold private health extras cover, HICAPS claiming also directly reduces your out-of-pocket cost — typically $20–$50 per session depending on your policy and provider. This makes the credential check financially meaningful as well as quality-related.</p>
<h2>The Initial Consultation Process</h2>
<p>How a clinic handles the booking and pre-treatment process tells you a great deal about the quality of the treatment itself. A well-run clinic will: send (or provide on arrival) a detailed intake form covering health history, medications, areas of concern, and treatment goals; brief the therapist on this information before your arrival; and have the therapist review your intake with you before beginning.</p>
<p>A clinic that books you in, points you to a room, and starts the treatment with no consultation is not operating at a professional standard — regardless of what their website says or how nice the room looks.</p>
<h2>Reading Reviews Correctly</h2>
<p>High overall review scores are table stakes — almost every business capable of surviving maintains a 4+ star average. What matters is the content of reviews, not the number. Look for reviews that describe specific outcomes: "my shoulder tension has significantly improved," "she found the exact spot that's been causing my headaches," "I explained what I needed and the treatment was completely tailored to that."</p>
<p>Generic positive reviews — "amazing massage, so relaxing, will definitely be back" — are less informative. They tell you the experience was pleasant; they don't tell you whether the practitioner was technically skilled.</p>
<h2>What to Ask Before You Book</h2>
<p>Don't be reluctant to call and ask questions before your first booking. A quality clinic will welcome this. Useful questions include: What qualifications does the therapist hold? Do you have HICAPS facilities? Can I request a specific therapist for future bookings? What do you recommend for [your specific issue]?</p>
<p>The quality of the clinic's response to these questions — whether it's specific, knowledgeable, and non-defensive — is itself a reliable indicator of the standard you can expect from the treatment.</p>
<div class="article-callout">
  <h3>Quality Checklist</h3>
  <ul>
    <li>Specific practitioner qualifications listed on website</li>
    <li>HICAPS / private health claiming available</li>
    <li>Structured intake form process</li>
    <li>Pre-treatment consultation with therapist</li>
    <li>Specific rather than generic treatment descriptions</li>
    <li>Reviews that describe outcomes, not just atmosphere</li>
  </ul>
</div>`
  },
  'gift-guide': {
    title: 'Massage and Wellness Gift Guide: How to Choose the Right Experience',
    desc: 'Giving a massage or wellness experience as a gift requires more thought than buying a voucher. Here\'s how to ensure your gift lands well.',
    image: 'images/category-couples.png',
    body: `<p class="lead">A massage or wellness experience is one of the most genuinely useful gifts you can give — but only if it's chosen thoughtfully. A voucher for the wrong type of treatment at the wrong type of venue is money spent without meaning. Here's how to choose something that will actually be used and valued.</p>
<h2>Match the Venue to the Recipient</h2>
<p>The single most common mistake with wellness gifts is choosing a venue based on your own preferences rather than the recipient's. If your partner is a firm-pressure, outcomes-focused massage person, a delicate, softly lit luxury spa may not suit them at all — regardless of how beautiful the space is. If the recipient is unfamiliar with massage, a welcoming, accessible environment with clear processes matters more than prestigious pricing.</p>
<p>Consider: What's their tolerance for sensory environments? Do they value practicality over experience? Have they mentioned a specific issue (sore back, tired legs, stress) that a specific modality would address? Do they tend to prefer boutique or structured experiences?</p>
<h2>Couples Treatments</h2>
<p>For couples, the shared experience is the point — the quality of the treatment environment matters as much as the treatment itself. South Yarra in Melbourne and Bondi Junction in Sydney have the strongest infrastructure for couples treatments: purpose-built double rooms, post-treatment lounges, and the kind of aesthetic investment that makes the occasion feel genuinely special.</p>
<p>When booking a couples treatment as a gift, check the following: Is the treatment room a genuine double room or just two standard rooms side-by-side? Is there a shared post-treatment space? Are refreshments provided? Can you add a glass of champagne or other personalisation? These details separate the well-designed couples experience from the one that simply happens to have two massage tables.</p>
<h2>Voucher vs. Direct Booking</h2>
<p>Gift vouchers have the advantage of flexibility — the recipient can choose their own time and therapist. Direct bookings have the advantage of certainty — you've made the decision, so all they need to do is turn up. For a gift to someone who might not get around to booking themselves, a direct booking removes that friction.</p>
<p>If giving a voucher, choose one from a specific clinic rather than a generic platform. Clinic-specific vouchers have no hidden fees, no platform complications, and demonstrate that you've thought about which venue specifically suits the recipient.</p>
<h2>What to Include</h2>
<p>A well-prepared gift goes beyond the voucher itself. Include specific information about the venue — the clinic's ethos, what to expect, how to prepare — particularly for someone who hasn't experienced professional massage before. A brief note that says "I chose this clinic specifically because..." shows consideration beyond a transaction.</p>
<p>For premium occasions, consider pairing with a dinner booking at a nearby restaurant, a product they can use at home (quality oils, body scrub), or a brief description of the specific treatment you've booked and why you chose it for them.</p>
<div class="article-callout">
  <h3>Gift Occasions by Venue Type</h3>
  <ul>
    <li><strong>Birthday or anniversary:</strong> Premium spa with environment investment (South Yarra, Bondi Junction)</li>
    <li><strong>Stress relief for a colleague or friend:</strong> Accessible, well-reviewed remedial clinic</li>
    <li><strong>Active partner / sports recovery:</strong> Specialist deep tissue or sports massage clinic</li>
    <li><strong>First-timer:</strong> Welcoming, well-reviewed venue with clear intake process</li>
    <li><strong>Couples treatment:</strong> Purpose-built couples suite with post-treatment space</li>
  </ul>
</div>`
  },
  'booking-tools': {
    title: 'Booking Your Massage: Online Tools, What to Ask, and How to Prepare',
    desc: 'A practical guide to booking a massage appointment effectively — from choosing the right platform to knowing exactly what to communicate before your session.',
    image: 'images/category-foot.png',
    body: `<p class="lead">The logistics of booking a massage seem simple, but a few practical steps can significantly improve the experience before you've even arrived. Here's a straightforward guide to the booking process — from finding a provider to arriving prepared.</p>
<h2>Where to Book</h2>
<p>Most quality clinics in Melbourne and Sydney operate their own booking systems — either via their website or through platforms like Mindbody, TimeTrade, or Cliniko. These clinic-direct systems are preferable to marketplace platforms because they give you direct contact with the clinic, clearer communication about availability, and no third-party fees.</p>
<p>Marketplaces (Groupon, Treatme, similar) can offer genuine discounts, but be cautious: discounted first visits sometimes indicate a clinic that relies on promotional pricing rather than word-of-mouth quality. If a clinic's primary customer acquisition is via discount platforms rather than returning clients, that's a signal worth considering.</p>
<h2>What to Communicate When Booking</h2>
<p>When booking — whether online or by phone — provide specific information about why you're coming in. Not just "60-minute massage" but: what you're dealing with physically, what outcome you're hoping for, any health conditions that might be relevant, and your pressure preference. This information allows the clinic to allocate the right therapist and prepare appropriately.</p>
<p>If you've had previous treatments that were particularly effective or ineffective, mention this. "I've had deep tissue before and found it worked well for my shoulder" or "I had a relaxation massage recently that was too light for what I needed" — this kind of specificity helps a competent therapist calibrate from the beginning rather than spending the first ten minutes of your session figuring out what you actually want.</p>
<h2>Timing Your Booking</h2>
<p>Schedule your appointment for a time when you're not rushing before or immediately after. Arriving stressed and needing to leave immediately limits the value of the session. Where possible, allow 15 minutes of buffer either side — arrive a few minutes early to complete intake forms calmly, and don't book something immediately after that will pressure you to leave quickly.</p>
<p>Avoid booking intense deep tissue work directly before or after other physically demanding activities. If you're running a race on the weekend, a remedial session Thursday is fine; a deep tissue session Saturday morning is not ideal. Your body needs a brief recovery window after intense deep tissue work.</p>
<h2>What to Bring and Wear</h2>
<p>Most clinics provide everything needed — table linen, towels, oils. You don't need to bring anything specific. Wear clothes that are easy to remove and put back on, particularly if you'll be changing in a small treatment room. For a head-and-neck-focused session, avoid wearing a collared shirt that limits access to the upper back and shoulders.</p>
<p>Don't arrive wearing heavy perfume or cologne. For the practitioner and other clients, this can be genuinely uncomfortable in a small, enclosed treatment room.</p>
<h2>Cancellation and Rebooking Policies</h2>
<p>Understand the clinic's cancellation policy before you book. Most reputable clinics operate a 24-hour cancellation window — cancelling after this point incurs a fee, typically 50–100% of the session cost. This is industry standard and reasonable — same-day cancellations represent a lost time slot the therapist can't fill.</p>
<p>If you've found a therapist you connect with, rebook directly with them at the end of your session rather than going through the general booking system. Most therapists keep their regulars on a consistent schedule, and rebooking at the desk secures your preferred time before their availability is consumed by other bookings.</p>`
  }
};

function genArticle(slug, art) {
  const canonical = `article-${slug}.html`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": art.title,
    "description": art.desc,
    "image": `https://thaimassageforu.com/${art.image}`,
    "publisher": { "@type": "Organization", "name": "Massage Services For You", "url": "https://thaimassageforu.com" }
  };
  const relatedArticles = Object.entries(ARTICLES).filter(([s]) => s !== slug).slice(0, 4);
  return html({
    title: `${art.title} | Massage Services For You`,
    description: art.desc,
    canonical,
    ogImage: art.image,
    schema,
    children: `
<div class="article-hero">
  <img src="${art.image}" alt="${art.title}">
</div>
<div class="article-layout">
  <article class="article-body">
    <div class="breadcrumb breadcrumb-light mb-3">
      <a href="index.html">Home</a>
      <span class="breadcrumb-sep">›</span>
      <span>Wellness Guides</span>
      <span class="breadcrumb-sep">›</span>
      <span>${art.title.split(':')[0]}</span>
    </div>
    <p class="pill mb-2">Wellness Guide</p>
    <h1 style="font-size:clamp(1.6rem,3vw,2.25rem);margin-bottom:0.75rem;line-height:1.2">${art.title}</h1>
    <p class="article-meta">
      <span>Massage Services For You</span>
      <span>Editorial guide</span>
      <span>thaimassageforu.com</span>
    </p>
    <p style="border-left:3px solid var(--green);padding:0.75rem 1.25rem;color:var(--text-muted);font-size:1rem;line-height:1.7;margin-bottom:2rem;background:var(--green-light);border-radius:0 var(--radius) var(--radius) 0"><em>${art.desc}</em></p>
    ${art.body}
    <hr class="divider">
    <p class="text-muted text-sm">Browse our <a href="directory.html">full provider directory</a> across Melbourne and Sydney, or <a href="advertise.html">list your practice</a> with us.</p>
  </article>
  <aside>
    <div class="article-sidebar-card">
      <h3>Browse the Directory</h3>
      <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:1rem">${listingCount} verified providers across Melbourne and Sydney.</p>
      <a href="directory.html" class="btn btn-primary btn-sm" style="width:100%;justify-content:center">Open Directory</a>
    </div>
    <div class="article-sidebar-card">
      <h3>More Guides</h3>
      <ul>
        ${relatedArticles.map(([s, a]) => `<li><a href="article-${s}.html">${a.title.split(':')[0]}</a></li>`).join('')}
      </ul>
    </div>
    <div class="article-sidebar-card">
      <h3>City Guides</h3>
      <ul>
        <li><a href="melbourne.html">Melbourne Wellness Guide</a></li>
        <li><a href="sydney.html">Sydney Wellness Guide</a></li>
        <li><a href="melbourne-cbd.html">Melbourne CBD</a></li>
        <li><a href="south-yarra.html">South Yarra</a></li>
        <li><a href="surry-hills.html">Surry Hills</a></li>
        <li><a href="bondi-junction.html">Bondi Junction</a></li>
      </ul>
    </div>
  </aside>
</div>
`});
}

// ── STATIC PAGES ──
function genServices() {
  return html({
    title: "Massage & Therapy Service Types | Massage Services For You",
    description: "Understand the differences between relaxation, remedial, deep tissue, couples, and luxury spa treatments — and how to choose the right one for your needs.",
    canonical: "services.html",
    children: `
<div class="page-hero">
  <div class="container">
    <p class="page-hero-eyebrow">Treatment guide</p>
    <h1>Understanding Massage &amp; Therapy Services</h1>
    <p>Each massage modality serves a distinct purpose. Here's what you need to know before booking.</p>
  </div>
</div>
<section class="section">
  <div class="container" style="max-width:860px">
    <div style="display:flex;flex-direction:column;gap:2.5rem">
      ${[
        { icon: '💆', name: 'Relaxation Massage', badge: 'For: stress, sleep, general wellbeing', desc: 'Relaxation massage — often called Swedish massage — uses long, gliding strokes and gentle kneading to activate the parasympathetic nervous system. The pressure is light to medium. The goal is nervous system regulation: lowering cortisol, reducing mental stress, and promoting a state of deep physical calm. This is not the right choice if you have specific muscular tightness or structural complaints — but it\'s the correct tool if you\'re mentally depleted and need genuine rest.' },
        { icon: '💪', name: 'Remedial Massage', badge: 'For: specific injuries, posture problems, chronic tension', desc: 'Remedial massage is clinically targeted treatment. Qualified remedial therapists assess posture, range of motion, and muscular patterns before treating. The approach is outcome-focused: identifying the root cause of a complaint and addressing it methodically over one or more sessions. This is the correct choice for neck and shoulder tension, lower back complaints, headaches driven by muscular tightening, and post-injury rehabilitation. Look for HICAPS-enabled clinics — private health rebates often apply.' },
        { icon: '🔥', name: 'Deep Tissue Massage', badge: 'For: stubborn muscular tightness, sports recovery', desc: 'Deep tissue work targets the inner layers of muscles and connective tissue using slower strokes and sustained pressure. It can be mildly uncomfortable in areas of genuine tightness — this is expected and productive, not a sign that something is wrong. The correct choice when you\'re physically resilient and carrying specific, locatable muscular tightness. Not the correct choice when you\'re mentally depleted or your nervous system is already under stress.' },
        { icon: '👫', name: 'Couples Massage', badge: 'For: occasions, gifts, shared experiences', desc: 'Couples massage involves two people receiving treatments simultaneously in the same room, typically from two separate therapists. The quality of the shared experience depends enormously on the quality of the couples suite infrastructure — a genuine double room with appropriate ambience and post-treatment space is very different from simply two standard treatment rooms next to each other. Best suited for special occasions, anniversaries, birthdays, and gifts where the shared atmosphere is part of the value.' },
        { icon: '🌸', name: 'Pregnancy Massage', badge: 'For: expecting mothers, second and third trimester', desc: 'Pregnancy massage is specifically adapted for the physiological changes of pregnancy — positioning, pressure, and technique are all adjusted. It effectively addresses common pregnancy-related discomforts including lower back pain, sciatica, swollen ankles, and sleep disruption. Always book with a practitioner who has specific pregnancy massage training, and disclose your pregnancy and trimester when booking. Most clinics advise against massage in the first trimester.' },
        { icon: '🦶', name: 'Foot Massage & Reflexology', badge: 'For: tired feet, relaxation, circulation', desc: 'Foot massage and reflexology range from simple tired-foot relief to structured reflexology that applies pressure to specific points believed to correspond to different organs and body systems. Quality foot massage studios operate at a range of price points and are often the most accessible entry point to regular massage for first-time clients. Richmond and Surry Hills have strong concentrations of reputable studios.' },
        { icon: '✨', name: 'Luxury Spa & Beauty', badge: 'For: occasions, gifts, full-sensory retreats', desc: 'Luxury spa treatments combine massage with aesthetic treatments, advanced skincare, hot stone therapy, aromatherapy, and similar modalities in premium, purpose-designed environments. The environment is as much the product as the treatment itself — these are experiences as much as therapies. South Yarra and Bondi Junction lead in this category within our coverage area.' },
      ].map(s => `<div class="card" style="flex-direction:row;align-items:flex-start;gap:1.25rem;padding:1.5rem;border-radius:var(--radius-lg)">
        <div style="font-size:2.5rem;flex-shrink:0">${s.icon}</div>
        <div>
          <h2 style="font-size:1.25rem;margin-bottom:0.35rem">${s.name}</h2>
          <span class="pill" style="margin-bottom:0.6rem;display:inline-block">${s.badge}</span>
          <p style="color:var(--text-muted);font-size:0.9375rem;line-height:1.7">${s.desc}</p>
        </div>
      </div>`).join('\n')}
    </div>
    <div class="mt-4 text-center">
      <a href="directory.html" class="btn btn-primary">Browse providers by category</a>
    </div>
  </div>
</section>
`});
}

function genAbout() {
  return html({
    title: "About Massage Services For You | Editorial Wellness Directory",
    description: "Massage Services For You is an independent editorial directory of premium massage, beauty, and therapy providers in Melbourne and Sydney. Learn about our approach.",
    canonical: "about.html",
    children: `
<div class="page-hero">
  <div class="container">
    <p class="page-hero-eyebrow">About</p>
    <h1>About Massage Services For You</h1>
    <p>An independent editorial guide to premium wellness providers in Melbourne and Sydney.</p>
  </div>
</div>
<section class="section">
  <div class="container" style="max-width:780px">
    <h2 style="margin-bottom:1rem">What This Is</h2>
    <p style="font-size:1.0625rem;color:var(--text-muted);line-height:1.8;margin-bottom:1.5rem">Massage Services For You is an independent editorial directory covering massage, beauty, and therapy services in Melbourne and Sydney. We research and document the local wellness market to help people make better-informed decisions about where to book — and what to expect when they get there.</p>
    <p style="color:var(--text-muted);line-height:1.8;margin-bottom:1.5rem">The site combines a searchable directory of ${listingCount} verified local providers with original editorial content — suburb guides, service comparisons, and practical guides written for people who take their wellness decisions seriously. We don't use templated wording or generic descriptions. Every suburb guide, article, and listing reflects research into the actual market.</p>
    <h2 style="margin-top:2rem;margin-bottom:1rem">How We Operate</h2>
    <p style="color:var(--text-muted);line-height:1.8;margin-bottom:1rem">This site is independently operated. Provider listings are compiled through research — we do not require payment for inclusion in our directory. Featured placement involves a commercial arrangement, which is disclosed on our <a href="affiliate.html">affiliate and advertising disclosure page</a>.</p>
    <p style="color:var(--text-muted);line-height:1.8;margin-bottom:1rem">Our editorial content — the suburb guides, service type explanations, comparison articles — is produced independently of commercial relationships. We aim to give readers accurate, useful information regardless of whether a provider advertises with us.</p>
    <h2 style="margin-top:2rem;margin-bottom:1rem">Coverage Area</h2>
    <p style="color:var(--text-muted);line-height:1.8;margin-bottom:1.5rem">We currently cover 8 suburbs across Melbourne (Melbourne CBD, South Yarra, Richmond, St Kilda) and Sydney (Sydney CBD, Surry Hills, Bondi Junction, Parramatta), with ${listingCount} listed providers. We plan to expand coverage to additional suburbs over time.</p>
    <div class="info-box">
      <h3>Contact and Corrections</h3>
      <p style="color:var(--text-muted);font-size:0.9375rem;margin-top:0.4rem">If you've found an error in a listing, have a question about our coverage, or want to discuss advertising, use our <a href="contact.html">contact page</a>. We review all submissions and respond to genuine inquiries.</p>
    </div>
  </div>
</section>
`});
}

function genContact() {
  return html({
    title: "Contact | Massage Services For You",
    description: "Get in touch with Massage Services For You — for listing corrections, advertising enquiries, or editorial feedback.",
    canonical: "contact.html",
    children: `
<div class="page-hero">
  <div class="container">
    <p class="page-hero-eyebrow">Contact</p>
    <h1>Get in Touch</h1>
    <p>For listing corrections, advertising enquiries, or editorial feedback.</p>
  </div>
</div>
<section class="section">
  <div class="container" style="max-width:680px">
    <div id="formSuccess" style="display:none" class="alert">✓ Thank you — your message has been received. We'll respond within 2 business days.</div>
    <form id="contactForm">
      <div class="form-group">
        <label class="form-label" for="f-name">Full name</label>
        <input class="form-input" id="f-name" type="text" placeholder="Your name" required>
      </div>
      <div class="form-group">
        <label class="form-label" for="f-email">Email address</label>
        <input class="form-input" id="f-email" type="email" placeholder="you@example.com" required>
      </div>
      <div class="form-group">
        <label class="form-label" for="f-subject">Subject</label>
        <select class="form-select" id="f-subject">
          <option>Listing correction or update</option>
          <option>Advertising enquiry</option>
          <option>Editorial feedback</option>
          <option>New listing submission</option>
          <option>General question</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label" for="f-message">Message</label>
        <textarea class="form-textarea" id="f-message" placeholder="Describe your enquiry in detail…" required></textarea>
      </div>
      <button type="submit" class="btn btn-primary">Send message</button>
    </form>
  </div>
</section>
`});
}

function genFaq() {
  const faqs = [
    { q: 'How do I know which type of massage to book?', a: 'Start with what you\'re trying to achieve. If you have specific muscular tightness or an injury-related complaint, book remedial or deep tissue. If you\'re mentally exhausted and need to switch off, book relaxation massage. If you\'re unsure, call the clinic and describe your situation — a well-run clinic will guide you to the right modality.' },
    { q: 'How long should my appointment be?', a: 'For a full-body treatment, 60–75 minutes is the practical minimum. 90 minutes allows your therapist to work the entire body thoroughly without rushing. For targeted treatment on a specific area (shoulders, lower back), 45 minutes can be sufficient. For a genuine stress-reset or luxury experience, 90 minutes or more is appropriate.' },
    { q: 'Can I claim massage on private health insurance?', a: 'Remedial massage from a qualified practitioner is rebatable through most Australian private health extras cover policies. Look for HICAPS-enabled clinics — they can process the rebate on-the-spot. Relaxation massage and most spa treatments are generally not rebatable. Check your policy details for exact coverage.' },
    { q: 'What should I do if the pressure is wrong during a treatment?', a: 'Say something immediately. Therapists genuinely want feedback — adjusting pressure is a normal and professional part of delivering a good session. Most clients stay silent through pressure that\'s too firm or too light, which diminishes the quality of the treatment. Speaking up promptly leads to a better session, not awkwardness.' },
    { q: 'How do I find a reputable practitioner?', a: 'Look for specific qualifications listed on clinic websites (Advanced Diploma of Remedial Massage, Cert IV, Myotherapy qualifications), HICAPS integration, a structured intake process, and reviews that describe specific outcomes rather than just general positivity. These markers reliably indicate professional standards.' },
    { q: 'Is it normal to feel sore after a massage?', a: 'Mild soreness for 24–48 hours after a deep tissue or remedial session is common and expected. This indicates the treatment reached the depth it was designed to. If you experience significant pain or bruising, follow up with the clinic. After a relaxation massage, you should feel calm and rested with no soreness.' },
    { q: 'How far in advance should I book?', a: 'For popular clinics and desirable time slots (lunchtime, early evening, weekends), 3–7 days in advance is typical. Well-reviewed boutique studios in South Yarra and Bondi Junction often book out a week or more ahead for weekend slots. For urgent or same-day bookings, calling directly gives you the best chance of finding availability.' },
    { q: 'Can I request the same therapist for future bookings?', a: 'Yes, and it\'s worth doing if you\'ve had a good session. Continuity with a single therapist produces meaningfully better results over time — they understand your history, your problem areas, and how your body responds to treatment. Most clinics will accommodate therapist preferences and can set up recurring bookings with your preferred practitioner.' },
  ];
  return html({
    title: "Frequently Asked Questions | Massage Services For You",
    description: "Common questions about booking massage services in Melbourne and Sydney — modality selection, health fund rebates, what to expect, and more.",
    canonical: "faq.html",
    children: `
<div class="page-hero">
  <div class="container">
    <p class="page-hero-eyebrow">FAQ</p>
    <h1>Frequently Asked Questions</h1>
    <p>Practical answers to the most common questions about booking massage in Melbourne and Sydney.</p>
  </div>
</div>
<section class="section">
  <div class="container" style="max-width:780px">
    ${faqs.map(f => `<div class="faq-item">
      <div class="faq-q">${f.q}<span class="faq-icon">+</span></div>
      <div class="faq-a">${f.a}</div>
    </div>`).join('\n')}
    <div class="mt-4 text-center">
      <p class="text-muted text-sm">Still have a question? <a href="contact.html">Get in touch</a> and we'll help.</p>
    </div>
  </div>
</section>
`});
}

function genAdvertise() {
  return html({
    title: "Advertise & Get Listed | Massage Services For You",
    description: "Reach clients actively searching for massage and wellness services in Melbourne and Sydney. Learn about featured listing and advertising options.",
    canonical: "advertise.html",
    children: `
<div class="page-hero">
  <div class="container">
    <h1>Reach clients who are actively looking</h1>
    <p>Massage Services For You connects wellness seekers with quality providers across Melbourne and Sydney. Featured placement puts your practice in front of people already researching their next booking.</p>
  </div>
</div>
<section class="section">
  <div class="container">
    <div class="text-center section-header">
      <p class="eyebrow">Why advertise</p>
      <h2 class="section-title">What makes this audience different</h2>
    </div>
    <div class="grid-4">
      <div class="benefit-card"><div class="benefit-icon">🎯</div><p class="benefit-title">High-intent audience</p><p class="benefit-desc">Visitors are actively researching and comparing providers — not passive browsers.</p></div>
      <div class="benefit-card"><div class="benefit-icon">📍</div><p class="benefit-title">Suburb-level placement</p><p class="benefit-desc">Your listing appears in the specific suburb guides where your clients are searching.</p></div>
      <div class="benefit-card"><div class="benefit-icon">📰</div><p class="benefit-title">Editorial environment</p><p class="benefit-desc">Featured alongside quality editorial content that builds trust with readers.</p></div>
      <div class="benefit-card"><div class="benefit-icon">📊</div><p class="benefit-title">Transparent pricing</p><p class="benefit-desc">Clear, fixed monthly pricing. No auction model, no surprise charges.</p></div>
    </div>
  </div>
</section>
<section class="section-alt">
  <div class="container">
    <div class="text-center section-header">
      <p class="eyebrow">Pricing</p>
      <h2 class="section-title">Listing packages</h2>
    </div>
    <div class="grid-3" style="max-width:1080px;margin:0 auto">
      <div class="pricing-card">
        <p style="font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-muted)">Suburb Featured</p>
        <p class="pricing-price">$99</p>
        <p class="pricing-period">per month</p>
        <ul class="pricing-features">
          <li>Featured badge on your listing card</li>
          <li>Prominent placement in suburb guide</li>
          <li>Featured section on homepage and city page</li>
          <li>Direct booking link integration</li>
          <li>Editorially reviewed placement</li>
        </ul>
        <a href="contact.html" class="btn btn-outline" style="width:100%;justify-content:center">Request placement</a>
      </div>
      <div class="pricing-card featured-pricing">
        <p style="font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--green)">City-Wide Featured</p>
        <p class="pricing-price">$299</p>
        <p class="pricing-period">per month</p>
        <ul class="pricing-features">
          <li>Everything in Suburb Featured</li>
          <li>Placement across Melbourne or Sydney pages</li>
          <li>Featured listings page priority</li>
          <li>Homepage featured grid inclusion</li>
          <li>Editorial highlight in relevant guide</li>
        </ul>
        <a href="contact.html" class="btn btn-primary" style="width:100%;justify-content:center">Request placement</a>
      </div>
      <div class="pricing-card premium-pricing">
        <p style="font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--premium-ink)">★ Premium Top Listing</p>
        <p class="pricing-price">$599</p>
        <p class="pricing-period">per month</p>
        <ul class="pricing-features">
          <li>Everything in City-Wide Featured</li>
          <li>Top position above all featured listings</li>
          <li>Dedicated premium block on the homepage</li>
          <li>First position in your suburb guide and the directory</li>
          <li>Expanded card with phone, hours, and three highlight tags</li>
          <li>Limited availability — a small number of slots per city</li>
        </ul>
        <a href="contact.html" class="btn btn-premium" style="width:100%;justify-content:center">Enquire about premium</a>
      </div>
    </div>
    <p class="text-center text-muted text-sm mt-3">All placements are editorially assessed. We do not guarantee placement for all applicants. <a href="affiliate.html">Disclosure policy</a>.</p>
  </div>
</section>
<div class="cta-section">
  <h2>Ready to discuss a listing?</h2>
  <p>Use our contact form to send us your clinic details and what you're looking for. We'll respond within 2 business days.</p>
  <a href="contact.html" class="btn btn-white">Send an enquiry</a>
</div>
`});
}

function genSubmit() {
  return html({
    title: "Submit a Listing | Massage Services For You",
    description: "Submit your massage or wellness practice for consideration in the Massage Services For You directory.",
    canonical: "submit-a-listing.html",
    children: `
<div class="page-hero">
  <div class="container">
    <p class="page-hero-eyebrow">Submit a listing</p>
    <h1>List Your Practice</h1>
    <p>We review new listing applications on a rolling basis. Basic directory inclusion is free — featured placement involves a commercial arrangement.</p>
  </div>
</div>
<section class="section">
  <div class="container" style="max-width:680px">
    <div class="alert">We aim to respond to all submissions within 5 business days. Inclusion in the directory is at our editorial discretion.</div>
    <form id="contactForm">
      <div class="form-group">
        <label class="form-label">Business name</label>
        <input class="form-input" type="text" placeholder="Your practice name" required>
      </div>
      <div class="form-group">
        <label class="form-label">City</label>
        <select class="form-select">
          <option>Melbourne</option>
          <option>Sydney</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Suburb</label>
        <input class="form-input" type="text" placeholder="e.g. South Yarra, Surry Hills">
      </div>
      <div class="form-group">
        <label class="form-label">Primary service category</label>
        <select class="form-select">
          <option>Relaxation Massage</option>
          <option>Remedial Massage</option>
          <option>Deep Tissue Massage</option>
          <option>Couples Massage</option>
          <option>Pregnancy Massage</option>
          <option>Foot Massage &amp; Reflexology</option>
          <option>Luxury Spa &amp; Beauty</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Website</label>
        <input class="form-input" type="url" placeholder="https://yourwebsite.com.au">
      </div>
      <div class="form-group">
        <label class="form-label">Contact email</label>
        <input class="form-input" type="email" placeholder="contact@yourpractice.com.au" required>
      </div>
      <div class="form-group">
        <label class="form-label">Brief description of your practice</label>
        <textarea class="form-textarea" placeholder="Tell us about your services, qualifications, and what makes your practice stand out…" required></textarea>
      </div>
      <button type="submit" class="btn btn-primary">Submit for review</button>
    </form>
    <div id="formSuccess" style="display:none;margin-top:1rem" class="alert">✓ Thank you — your submission has been received. We'll be in touch within 5 business days.</div>
  </div>
</section>
`});
}

function genAffiliate() {
  return html({
    title: "Affiliate & Advertising Disclosure | Massage Services For You",
    description: "How Massage Services For You is funded — including display advertising, featured listings, and affiliate commission arrangements.",
    canonical: "affiliate.html",
    children: `
<div class="page-hero">
  <div class="container">
    <p class="page-hero-eyebrow">Transparency</p>
    <h1>Affiliate &amp; Advertising Disclosure</h1>
    <p>How this site is funded, and what that means for our editorial content.</p>
  </div>
</div>
<section class="section">
  <div class="container" style="max-width:780px">
    <p class="text-muted" style="margin-bottom:2rem;font-size:0.875rem">Last updated: January 2025</p>
    
    <h2 style="margin-bottom:0.75rem">How This Site Is Funded</h2>
    <p style="color:var(--text-muted);line-height:1.8;margin-bottom:1.25rem">Massage Services For You is an independently operated directory site. It generates revenue through three mechanisms: display advertising (Google AdSense), paid placement arrangements with providers (featured and premium listings), and affiliate commissions from booking platforms. This disclosure page explains each of these clearly.</p>
    
    <h2 style="margin-top:2rem;margin-bottom:0.75rem">Display Advertising</h2>
    <p style="color:var(--text-muted);line-height:1.8;margin-bottom:1rem">This site participates in the Google AdSense program. AdSense may display advertisements from third-party advertisers based on the content of this site and your browsing history. We do not control which specific ads appear.</p>
    <p style="color:var(--text-muted);line-height:1.8;margin-bottom:1rem">If you wish to opt out of interest-based advertising from Google, you can do so at <a href="https://adssettings.google.com" target="_blank" rel="noopener">adssettings.google.com</a>. For general information about Google advertising, visit <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener">policies.google.com/technologies/ads</a>.</p>
    
    <h2 style="margin-top:2rem;margin-bottom:0.75rem">Featured and Premium Listings</h2>
    <p style="color:var(--text-muted);line-height:1.8;margin-bottom:1rem">Some listings in our directory are marked as "Featured." Featured placement involves a commercial arrangement — providers pay a monthly fee to be highlighted in relevant sections of the site. All featured listings are clearly identified with a "Featured" badge.</p>
    <p style="color:var(--text-muted);line-height:1.8;margin-bottom:1rem">A smaller number of listings are marked "Premium." Premium is our highest placement tier and also a paid arrangement: premium partners appear above featured listings on the homepage, on the relevant city and suburb guides, at the top of the featured practices page, and first in the directory. Every premium card carries a "★ Premium" badge identifying it as a placement in this tier. Premium partners are still verified against their own published business information before being listed, and premium status does not exempt a provider from removal if standards are not met.</p>
    <p style="color:var(--text-muted);line-height:1.8;margin-bottom:1rem">Commercial relationships do not influence the editorial content of suburb guides, service type descriptions, or comparison articles. Editorial copy is produced independently of advertising relationships.</p>
    
    <h2 style="margin-top:2rem;margin-bottom:0.75rem">Affiliate Commissions</h2>
    <p style="color:var(--text-muted);line-height:1.8;margin-bottom:1rem">Some booking links on this site include affiliate tracking codes. When you book through these links, we may receive a commission from the booking platform. This comes at no additional cost to you. The commission does not affect the booking price, and we do not receive any information about your personal booking details.</p>
    
    <h2 style="margin-top:2rem;margin-bottom:0.75rem">Editorial Independence</h2>
    <p style="color:var(--text-muted);line-height:1.8;margin-bottom:1rem">Our editorial standards are maintained independently of commercial arrangements. We do not guarantee positive editorial coverage to providers who advertise with us. Suburb guides, article content, and service comparisons reflect genuine research and editorial assessment, not commercial influence.</p>
    
    <div class="info-box" style="margin-top:2rem">
      <h3>Questions about this disclosure</h3>
      <p style="color:var(--text-muted);font-size:0.9375rem;margin-top:0.4rem">If you have questions about our commercial arrangements or editorial policy, use our <a href="contact.html">contact page</a>.</p>
    </div>
  </div>
</section>
`});
}

function genPrivacy() {
  return html({
    title: "Privacy Policy | Massage Services For You",
    description: "Privacy policy for Massage Services For You — how we handle data, cookies, and third-party services.",
    canonical: "privacy-policy.html",
    children: `
<div class="page-hero">
  <div class="container">
    <p class="page-hero-eyebrow">Legal</p>
    <h1>Privacy Policy</h1>
    <p>How we collect, use, and protect information on this site.</p>
  </div>
</div>
<section class="section">
  <div class="container" style="max-width:780px">
    <p class="text-muted" style="margin-bottom:2rem;font-size:0.875rem">Last updated: January 2025</p>
    ${[
      ['Information We Collect', 'Massage Services For You is a directory and editorial site. We do not require account creation or collect personal information as part of normal site use. If you use our contact or submission forms, we collect the information you provide (name, email address, and message content) for the purpose of responding to your enquiry.'],
      ['Cookies and Analytics', 'This site uses cookies for analytics purposes (to understand how visitors use the site) and for advertising (Google AdSense). Analytics data is aggregated and anonymised — we do not track individual user behaviour beyond what is necessary for site improvement. You can disable cookies in your browser settings, which may affect the functionality of some site features.'],
      ['Google AdSense and Advertising', 'We participate in Google AdSense, which uses cookies to serve ads based on your prior visits to this and other websites. You can opt out of personalised advertising by visiting Google\'s <a href="https://adssettings.google.com" target="_blank" rel="noopener">Ad Settings page</a>. We do not control the content of advertisements served through AdSense.'],
      ['Third-Party Links', 'This site contains links to external websites (provider websites, booking platforms, and related resources). We are not responsible for the privacy practices of these external sites. We recommend reviewing the privacy policy of any site you visit via a link from our directory.'],
      ['Data Retention', 'Contact form submissions are retained for up to 90 days for the purpose of responding to enquiries, then deleted. We do not sell, share, or transfer your personal information to third parties for marketing purposes.'],
      ['Your Rights', 'If you have submitted information through our contact form and would like it removed, or have any questions about how we handle your data, please use the contact page to make a request. We will respond within 5 business days.'],
    ].map(([h, p]) => `<h2 style="margin-top:2rem;margin-bottom:0.75rem">${h}</h2><p style="color:var(--text-muted);line-height:1.8;margin-bottom:1rem">${p}</p>`).join('')}
  </div>
</section>
`});
}

// ── WRITE ALL FILES ──
const pages = {
  'index.html': genHome(),
  'directory.html': genDirectory(),
  'featured-listings.html': genFeatured(),
  'melbourne.html': genMelbourne(),
  'sydney.html': genSydney(),
  'services.html': genServices(),
  'about.html': genAbout(),
  'contact.html': genContact(),
  'faq.html': genFaq(),
  'advertise.html': genAdvertise(),
  'submit-a-listing.html': genSubmit(),
  'affiliate.html': genAffiliate(),
  'privacy-policy.html': genPrivacy(),
};

// Suburb pages
for (const [slug, s] of Object.entries(SUBURBS)) {
  pages[`${slug}.html`] = genSuburb(slug, s);
}

// Article pages
for (const [slug, art] of Object.entries(ARTICLES)) {
  pages[`article-${slug}.html`] = genArticle(slug, art);
}

// Write all HTML files
let count = 0;
for (const [filename, content] of Object.entries(pages)) {
  fs.writeFileSync(path.join(DOCS, filename), content, 'utf8');
  console.log(`✓ ${filename}`);
  count++;
}

// Copy static assets
function copyDir(src, dest) {
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  for (const f of fs.readdirSync(src)) {
    const s = path.join(src, f);
    const d = path.join(dest, f);
    if (fs.statSync(s).isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

copyDir(path.join(PUBLIC, 'images'), path.join(DOCS, 'images'));
copyDir(path.join(PUBLIC, 'data'), path.join(DOCS, 'data'));
fs.copyFileSync(path.join(PUBLIC, 'sitemap.xml'), path.join(DOCS, 'sitemap.xml'));
fs.copyFileSync(path.join(PUBLIC, 'robots.txt'), path.join(DOCS, 'robots.txt'));
fs.copyFileSync(path.join(PUBLIC, 'ads.txt'), path.join(DOCS, 'ads.txt'));
if (fs.existsSync(path.join(PUBLIC, 'opengraph.jpg'))) {
  fs.copyFileSync(path.join(PUBLIC, 'opengraph.jpg'), path.join(DOCS, 'opengraph.jpg'));
}
if (fs.existsSync(path.join(PUBLIC, 'favicon.svg'))) {
  fs.copyFileSync(path.join(PUBLIC, 'favicon.svg'), path.join(DOCS, 'favicon.svg'));
}

console.log(`\n✅ Generated ${count} HTML pages + static assets → docs/`);

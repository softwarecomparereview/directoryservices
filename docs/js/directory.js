// ── DIRECTORY LISTING ENGINE ──
(async () => {
  let allListings = [];
  const grid = document.getElementById('dir-grid');
  const countEl = document.getElementById('dir-count');
  const searchInput = document.getElementById('dir-search');
  const citySelect = document.getElementById('dir-city');
  const catSelect = document.getElementById('dir-cat');
  const priceSelect = document.getElementById('dir-price');
  const resetBtn = document.getElementById('dir-reset');
  const mobileFilterBtn = document.getElementById('mobileFilterBtn');
  const filtersPanel = document.getElementById('filtersPanel');

  // Mobile filter toggle
  if (mobileFilterBtn && filtersPanel) {
    mobileFilterBtn.addEventListener('click', () => {
      filtersPanel.classList.toggle('open');
    });
  }

  function imgSrc(listing) {
    const catMap = {
      'Relaxation Massage': 'images/category-relaxation.png',
      'Deep Tissue Massage': 'images/category-deep-tissue.png',
      'Remedial Massage': 'images/category-remedial.png',
      'Couples Massage': 'images/category-couples.png',
      'Pregnancy Massage': 'images/category-pregnancy.png',
      'Foot Massage & Reflexology': 'images/category-foot.png',
      'Luxury Spa & Beauty': 'images/category-luxury-spa.png',
    };
    if (listing.image && !listing.image.includes('placeholder')) return listing.image;
    return catMap[listing.category] || 'images/category-relaxation.png';
  }

  // Premium top listings rank above featured, which rank above standard entries.
  // Ties inside the premium group are broken by premium_rank (lower first).
  //
  // The tier is opt-in via `premium_tier: "top-listing"`. The older boolean `premium` field
  // exists on some legacy records but was never rendered, so it alone does not grant the tier.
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

  function renderCard(l) {
    const isPremium = isTopListing(l);
    const premium = isPremium ? `<span class="badge badge-premium">★ Premium</span>` : '';
    const featured = (l.featured && !isPremium) ? `<span class="badge badge-featured">Featured</span>` : '';
    const price = l.price_band ? `<span class="badge badge-price">${l.price_band}</span>` : '';
    const tags = (l.badges || []).slice(0, isPremium ? 3 : 2).map(b => `<span class="card-tag">${b}</span>`).join('');
    // Outbound click attribution, consumed by the delegated tracker in js/main.js.
    const tier = isPremium ? 'premium' : (l.featured ? 'featured' : 'standard');
    const track = (action) => ` data-listing-id="${l.id}" data-listing-name="${l.business_name}" data-listing-tier="${tier}" data-listing-action="${action}"`;
    const booking = l.booking_url
      ? `<a href="${l.booking_url}" target="_blank" rel="noopener" class="btn btn-primary btn-sm"${track('booking')}>Book Now</a>`
      : '';
    const website = l.website
      ? `<a href="${l.website}" target="_blank" rel="noopener" class="btn btn-outline btn-sm"${track('website')}>Website ↗</a>`
      : '';
    const hours = l.opening_hours ? `<p class="card-hours">⏰ ${l.opening_hours}</p>` : '';
    const phone = (isPremium && l.phone)
      ? `<p class="card-phone">☎ <a href="tel:${l.phone.replace(/\s+/g, '')}"${track('phone')}>${l.phone}</a></p>`
      : '';
    const cardClass = ['card', isPremium ? 'premium' : (l.featured ? 'featured' : '')].filter(Boolean).join(' ');
    return `
      <div class="${cardClass}"${isPremium ? ` data-premium-listing="${l.id}"` : ''}>
        <div class="card-img">
          <img src="${imgSrc(l)}" alt="${l.business_name}" loading="lazy">
          <div class="card-badges">${premium}${featured}${price}</div>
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

  function getFilters() {
    return {
      q: (searchInput ? searchInput.value : '').toLowerCase().trim(),
      city: citySelect ? citySelect.value : '',
      cat: catSelect ? catSelect.value : '',
      price: priceSelect ? priceSelect.value : '',
    };
  }

  function applyFilters() {
    const f = getFilters();
    let results = allListings;
    if (f.q) results = results.filter(l =>
      l.business_name.toLowerCase().includes(f.q) ||
      l.suburb.toLowerCase().includes(f.q) ||
      l.category.toLowerCase().includes(f.q) ||
      (l.short_description || '').toLowerCase().includes(f.q)
    );
    if (f.city) results = results.filter(l => l.city === f.city);
    if (f.cat) results = results.filter(l => l.category === f.cat);
    if (f.price) results = results.filter(l => l.price_band === f.price);

    if (countEl) countEl.innerHTML = `Showing <strong>${results.length}</strong> of <strong>${allListings.length}</strong> providers`;

    if (results.length === 0) {
      grid.innerHTML = `<div class="no-results" style="grid-column:1/-1"><span>🔍</span><p>No providers match your current filters.</p><button onclick="resetFilters()" class="btn btn-outline btn-sm mt-2">Reset filters</button></div>`;
    } else {
      grid.innerHTML = results.map(renderCard).join('');
    }
  }

  window.resetFilters = function() {
    if (searchInput) searchInput.value = '';
    if (citySelect) citySelect.value = '';
    if (catSelect) catSelect.value = '';
    if (priceSelect) priceSelect.value = '';
    applyFilters();
  };

  if (resetBtn) resetBtn.addEventListener('click', resetFilters);
  [searchInput, citySelect, catSelect, priceSelect].forEach(el => {
    if (el) el.addEventListener('input', applyFilters);
  });

  // Load
  try {
    const r = await fetch('data/listings.json');
    allListings = await r.json();
    // Premium top listings first, then featured, then the rest
    allListings.sort(byPlacement);
    applyFilters();
  } catch (err) {
    if (grid) grid.innerHTML = `<p class="loading">Unable to load listings. Please try refreshing.</p>`;
  }
})();

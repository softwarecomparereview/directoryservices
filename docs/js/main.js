// ── MOBILE NAV ──
const navToggle = document.getElementById('navToggle');
const navMobile = document.getElementById('navMobile');
if (navToggle && navMobile) {
  navToggle.addEventListener('click', () => {
    navMobile.classList.toggle('open');
  });
}

// ── FAQ ACCORDION ──
document.querySelectorAll('.faq-q').forEach(q => {
  q.addEventListener('click', () => {
    const item = q.closest('.faq-item');
    const wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
    if (!wasOpen) item.classList.add('open');
  });
});

// ── ACTIVE NAV LINK ──
const path = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a, .nav-mobile a').forEach(a => {
  const href = a.getAttribute('href');
  if (href === path || (path === 'index.html' && href === 'index.html')) {
    a.classList.add('active');
  }
});

// ── CONTACT FORM SUBMIT ──
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    const btn = contactForm.querySelector('button[type="submit"]');
    const msg = document.getElementById('formSuccess');
    if (btn) btn.disabled = true;
    setTimeout(() => {
      if (msg) { msg.style.display = 'block'; }
      contactForm.reset();
      if (btn) btn.disabled = false;
    }, 800);
  });
}

// ── LISTING CLICK TRACKING ──
// Delegated listener so it also covers cards rendered client-side on directory.html.
// Any element carrying data-listing-id is reported to GA4 as a `listing_click` event.
// Works for static pages and the filtered directory alike; silently no-ops if GA4 is blocked.
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-listing-id]');
  if (!el) return;

  const payload = {
    listing_id: el.dataset.listingId,
    listing_name: el.dataset.listingName,
    listing_tier: el.dataset.listingTier,
    click_action: el.dataset.listingAction,
    destination: el.getAttribute('href') || '',
    page_location: window.location.pathname.split('/').pop() || 'index.html',
  };

  if (typeof window.gtag === 'function') {
    window.gtag('event', 'listing_click', payload);
    // Premium partners get a second, dedicated event so their traffic can be reported
    // on without filtering the whole listing_click stream.
    if (payload.listing_tier === 'premium') {
      window.gtag('event', 'premium_listing_click', payload);
    }
  }
}, { capture: true });

/**
 * Citizen Softwares — Main JavaScript (js/main.js)
 * Handles: Floating Pill Nav, Mobile Overlay Menu, Scroll Reveal (IntersectionObserver)
 */

(function () {
  'use strict';

  // =========================================================================
  // 1. Floating Header — shrink on scroll
  // =========================================================================
  const siteHeader = document.getElementById('siteHeader');

  if (siteHeader) {
    function handleHeaderScroll() {
      if (window.scrollY > 40) {
        siteHeader.classList.add('scrolled');
      } else {
        siteHeader.classList.remove('scrolled');
      }
    }
    window.addEventListener('scroll', handleHeaderScroll, { passive: true });
    handleHeaderScroll();
  }

  // =========================================================================
  // 2. Mobile Full-Screen Overlay Menu
  // =========================================================================
  let overlayOpen = false;
  let prevFocused = null;

  function openOverlay() {
    const mobileOverlay = document.getElementById('mobileOverlay');
    const navToggle = document.getElementById('navToggle');
    if (!mobileOverlay || overlayOpen) return;
    overlayOpen = true;
    prevFocused = document.activeElement;

    mobileOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';

    if (navToggle) navToggle.setAttribute('aria-expanded', 'true');

    // Focus first focusable link
    const firstFocusable = mobileOverlay.querySelector('a, button');
    setTimeout(() => { if (firstFocusable) firstFocusable.focus(); }, 120);
  }

  function closeOverlay() {
    const mobileOverlay = document.getElementById('mobileOverlay');
    const navToggle = document.getElementById('navToggle');
    if (!mobileOverlay || !overlayOpen) return;
    overlayOpen = false;

    mobileOverlay.classList.remove('open');
    document.body.style.overflow = '';

    if (navToggle) navToggle.setAttribute('aria-expanded', 'false');

    if (prevFocused && typeof prevFocused.focus === 'function') {
      prevFocused.focus();
    }
  }

  // Delegated click handler: works on any page regardless of load timing
  let isMobileNavigating = false;

  window.addEventListener('pageshow', () => {
    isMobileNavigating = false;
    closeOverlay();
  });

  document.addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('#navToggle, .nav-toggle');
    if (toggleBtn) {
      e.preventDefault();
      e.stopPropagation();
      if (overlayOpen) closeOverlay(); else openOverlay();
      return;
    }

    const closeBtn = e.target.closest('#overlayClose, .overlay-close');
    if (closeBtn) {
      e.preventDefault();
      closeOverlay();
      return;
    }

    const navLink = e.target.closest('.mobile-nav-link, .mobile-overlay .brand-link');
    if (navLink && overlayOpen) {
      const href = navLink.getAttribute('href');
      if (!href || href.startsWith('tel:') || href.startsWith('mailto:') || href.startsWith('https://wa.me')) {
        closeOverlay();
        return;
      }

      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();

      if (isMobileNavigating) return;
      isMobileNavigating = true;

      closeOverlay();

      const normalizePath = (p) => {
        const clean = (p || '').split('#')[0].split('?')[0].split('/').pop() || 'index';
        return clean.replace(/\.html$/i, '') || 'index';
      };
      const currentPath = normalizePath(window.location.pathname);
      const targetPath = normalizePath(href);
      const hash = href.includes('#') ? href.substring(href.indexOf('#')) : '';

      if (currentPath === targetPath) {
        setTimeout(() => {
          if (hash) {
            const targetEl = document.querySelector(hash);
            if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
          isMobileNavigating = false;
        }, 280);
        return;
      }

      // Close menu and navigate directly without getting stuck
      setTimeout(() => {
        isMobileNavigating = false;
        window.location.href = href;
      }, 180);
    }
  });

  // Close on Esc
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlayOpen) closeOverlay();
  });

  // Focus trap inside overlay
  if (mobileOverlay) {
    mobileOverlay.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const focusables = Array.from(
        mobileOverlay.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])')
      ).filter(el => !el.disabled);
      if (!focusables.length) return;
      const first = focusables[0];
      const last  = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
      }
    });
  }

  // =========================================================================
  // 3. Scroll Reveal Animations via IntersectionObserver
  // =========================================================================
  if ('IntersectionObserver' in window) {
    const revealEls = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );

    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  }

  // =========================================================================
  // 4. Smooth anchor scroll with header offset
  // =========================================================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const id = this.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        const offset = 90;
        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // =========================================================================
  // 5. Live clock in phone status bar
  // =========================================================================
  function updatePhoneClock() {
    const clockEls = document.querySelectorAll('.phone-status-time');
    if (!clockEls.length) return;
    const now = new Date();
    const h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = ((h % 12) || 12);
    const timeStr = `${h12}:${m} ${ampm}`;
    clockEls.forEach(el => { el.textContent = timeStr; });
  }
  updatePhoneClock();
  setInterval(updatePhoneClock, 30000);

  // =========================================================================
  // 6. Loading Splash Screen & Hero Video Readiness
  // =========================================================================
  const heroSection = document.getElementById('hero');
  const heroVideo   = document.getElementById('heroBgVideo');
  const siteSplash  = document.getElementById('siteSplash');

  function revealHeroContent() {
    if (heroSection && !heroSection.classList.contains('hero-visible')) {
      requestAnimationFrame(() => heroSection.classList.add('hero-visible'));
    }
  }

  // Keep hero background video live continuously without stalling
  if (heroVideo && !window.__heroVideoSkipped) {
    function ensureHeroVideoPlaying() {
      if (!heroVideo || window.__heroVideoSkipped || document.hidden) return;
      if (heroVideo.paused || heroVideo.ended) {
        const p = heroVideo.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    }

    heroVideo.addEventListener('loadeddata', ensureHeroVideoPlaying);
    heroVideo.addEventListener('canplay', ensureHeroVideoPlaying);
    heroVideo.addEventListener('ended', () => {
      heroVideo.currentTime = 0;
      ensureHeroVideoPlaying();
    });
    heroVideo.addEventListener('pause', () => {
      if (!document.hidden && !window.__heroVideoSkipped) {
        requestAnimationFrame(ensureHeroVideoPlaying);
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) ensureHeroVideoPlaying();
    });
    ensureHeroVideoPlaying();
  }

  if (siteSplash) {
    const SPLASH_KEY = 'citizensoftwaressplash_shown';
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (sessionStorage.getItem(SPLASH_KEY)) {
      siteSplash.remove();
      revealHeroContent();
    } else {
      document.body.classList.add('splash-locked');
      let splashDismissed = false;

      function dismissSplash() {
        if (splashDismissed) return;
        splashDismissed = true;
        try { sessionStorage.setItem(SPLASH_KEY, 'true'); } catch (e) {}

        siteSplash.classList.add('splash-dismissed');
        document.body.classList.remove('splash-locked');
        revealHeroContent();

        setTimeout(() => {
          if (siteSplash.parentNode) siteSplash.parentNode.removeChild(siteSplash);
        }, 850);
      }

      siteSplash.addEventListener('click', dismissSplash);
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
          dismissSplash();
        }
      });

      const minAnimationTime = isReducedMotion ? 150 : 450;
      const startTime = Date.now();

      // Wait briefly for first frame (loadeddata), capped at 900ms so LCP stays fast
      const videoReadyPromise = (heroVideo && !window.__heroVideoSkipped)
        ? new Promise((resolve) => {
            if (heroVideo.readyState >= 2) {
              resolve();
              return;
            }
            const onReady = () => {
              heroVideo.removeEventListener('loadeddata', onReady);
              heroVideo.removeEventListener('error', onReady);
              resolve();
            };
            heroVideo.addEventListener('loadeddata', onReady, { once: true });
            heroVideo.addEventListener('error', onReady, { once: true });
            setTimeout(onReady, 900);
          })
        : Promise.resolve();

      const minDelayPromise = new Promise((resolve) => {
        const remaining = Math.max(0, minAnimationTime - (Date.now() - startTime));
        setTimeout(resolve, remaining);
      });

      const maxFallbackTimer = setTimeout(dismissSplash, 950);

      Promise.all([videoReadyPromise, minDelayPromise]).then(() => {
        clearTimeout(maxFallbackTimer);
        dismissSplash();
      });
    }
  } else {
    revealHeroContent();
  }

  // =========================================================================
  // 7. Prefetch internal pages on hover / touchstart
  // =========================================================================
  if ('IntersectionObserver' in window) {
    const prefetched = new Set();
    function prefetchHref(href) {
      if (!href || prefetched.has(href)) return;
      try {
        const url = new URL(href, location.href);
        if (url.origin !== location.origin) return;
        prefetched.add(href);
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.href = href;
        link.as = 'document';
        document.head.appendChild(link);
      } catch (e) {}
    }

    document.querySelectorAll('a[href]').forEach(a => {
      const onPrefetch = () => prefetchHref(a.getAttribute('href'));
      a.addEventListener('mouseenter', onPrefetch, { once: true, passive: true });
      a.addEventListener('touchstart', onPrefetch, { once: true, passive: true });
    });
  }

  // Speculation Rules for instant navigation
  if (!document.querySelector('script[type="speculationrules"]')) {
    try {
      const sr = document.createElement('script');
      sr.type = 'speculationrules';
      sr.textContent = JSON.stringify({
        prefetch: [{ source: 'list', urls: ['/', '/products', '/founders', '/about', '/contact', '/schoolmate'] }]
      });
      document.head.appendChild(sr);
    } catch (e) {}
  }

  // Clean navigation from subpages without fighting browser history or overlay transitions
  (function initBackNavigation() {
    const path = window.location.pathname;
    const isHome = path === '/' || path === '' || path.endsWith('/index.html') || path.endsWith('\\index.html');
    if (!isHome && siteHeader) {
      siteHeader.querySelectorAll('.nav-link').forEach((link) => {
        link.addEventListener('click', () => {
          isMobileNavigating = false;
          closeOverlay();
        });
      });
    }
  })();

  // =========================================================================
  // 9. Office Phone Number Copy-to-Clipboard
  // =========================================================================
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-copy-number]');
    if (!btn) return;
    const textToCopy = btn.getAttribute('data-copy-number');
    if (!textToCopy) return;

    function markCopied() {
      const label = btn.querySelector('.copy-label');
      const prevText = label ? label.textContent : 'Copy';
      btn.classList.add('copied');
      if (label) label.textContent = 'Copied';
      setTimeout(() => {
        btn.classList.remove('copied');
        if (label) label.textContent = prevText;
      }, 1800);
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(textToCopy).then(markCopied).catch(() => fallbackCopy());
    } else {
      fallbackCopy();
    }

    function fallbackCopy() {
      const ta = document.createElement('textarea');
      ta.value = textToCopy;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        markCopied();
      } catch (err) {}
      document.body.removeChild(ta);
    }
  });

  // =========================================================================
  // 10. Global Visitor Analytics (Supabase — runs once per visitor session)
  // =========================================================================
  (async function () {
    const TRACK_KEY = 'cs_visit_tracked';
    try {
      if (window.sessionStorage && sessionStorage.getItem(TRACK_KEY)) return;
      if (window.sessionStorage) sessionStorage.setItem(TRACK_KEY, '1');
    } catch (_) {}

    const SUPABASE_URL = 'https://jjraluhoybumzpdikark.supabase.co';
    const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpqcmFsdWhveWJ1bXpwZGlrYXJrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIzOTMxODMsImV4cCI6MjA5Nzk2OTE4M30.N1_17ZWppfiHlyhZUjkmvoYf98_1qyiAWJ5uEihQx2M';

    const ua = navigator.userAgent || '';
    const ref = document.referrer || '';

    // 1. Traffic Source detection
    function getTrafficSource(r) {
      if (!r) return 'Direct';
      const lower = r.toLowerCase();
      if (lower.includes('google.')) return 'Google Search';
      if (lower.includes('instagram.com') || lower.includes('l.instagram.com')) return 'Instagram';
      if (lower.includes('whatsapp.com') || lower.includes('wa.me')) return 'WhatsApp';
      if (lower.includes('facebook.com') || lower.includes('fb.com') || lower.includes('l.facebook.com')) return 'Facebook';
      if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'YouTube';
      if (lower.includes('linkedin.com')) return 'LinkedIn';
      if (lower.includes('bing.com')) return 'Bing Search';
      try { return new URL(r).hostname; } catch { return 'Other'; }
    }

    // 2. Device, Browser & OS detection
    const deviceType = /iPad|Tablet/i.test(ua) ? 'Tablet' : (/Mobi|Android|iPhone/i.test(ua) ? 'Mobile' : 'Desktop');
    const browser = /Edg/i.test(ua) ? 'Edge' : (/Chrome|CriOS/i.test(ua) ? 'Chrome' : (/Safari/i.test(ua) ? 'Safari' : (/Firefox|FxiOS/i.test(ua) ? 'Firefox' : 'Other')));
    const os = /Android/i.test(ua) ? 'Android' : (/iPhone|iPad|iPod/i.test(ua) ? 'iOS' : (/Windows/i.test(ua) ? 'Windows' : (/Mac OS X|Macintosh/i.test(ua) ? 'macOS' : (/Linux/i.test(ua) ? 'Linux' : 'Other'))));

    // 3. Location lookup (Country, State, City - no ISP)
    let country = null, state = null, city = null;
    try {
      const geoRes = await fetch('https://ipapi.co/json/');
      if (geoRes.ok) {
        const geo = await geoRes.json();
        country = geo.country_name || null;
        state = geo.region || null;
        city = geo.city || null;
      }
    } catch (_) {}

    // 4. Save to Supabase
    fetch(`${SUPABASE_URL}/rest/v1/citizen_softwares`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        site_name: 'citizensoftwares.com',
        traffic_source: getTrafficSource(ref),
        referrer_url: ref || null,
        device_type: deviceType,
        browser: browser,
        os: os,
        country: country,
        state: state,
        city: city
      })
    }).catch(() => {});
  })();

})();


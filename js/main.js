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
      // If no href or it's a telephone/email/whatsapp link, close immediately without intercepting
      if (!href || href.startsWith('tel:') || href.startsWith('mailto:') || href.startsWith('https://wa.me')) {
        closeOverlay();
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      if (isMobileNavigating) return;
      isMobileNavigating = true;

      // Start the reverse circular wipe animation immediately (same as close button)
      closeOverlay();

      const currentPath = window.location.pathname.split('/').pop() || 'index.html';
      const targetPath = href.split('#')[0].split('/').pop() || 'index.html';
      const hash = href.includes('#') ? href.substring(href.indexOf('#')) : '';

      // If already on the target page, smoothly scroll to anchor or top after wipe
      if (currentPath === targetPath) {
        setTimeout(() => {
          if (hash) {
            const targetEl = document.querySelector(hash);
            if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
          isMobileNavigating = false;
        }, 550);
        return;
      }

      // Navigating to a different page: let the reverse circular wipe play out, then navigate
      setTimeout(() => {
        window.location.href = href;
      }, 550);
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

  // Pause hero background video when scrolled out of view or tab is hidden
  if (heroVideo && !window.__heroVideoSkipped) {
    let heroVisibleInViewport = true;

    function syncHeroVideoPlayback() {
      if (!heroVideo || window.__heroVideoSkipped) return;
      if (heroVisibleInViewport && !document.hidden) {
        const p = heroVideo.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } else {
        heroVideo.pause();
      }
    }

    if ('IntersectionObserver' in window && heroSection) {
      const heroVidObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          heroVisibleInViewport = entry.isIntersecting;
          syncHeroVideoPlayback();
        });
      }, { threshold: 0.05 });
      heroVidObserver.observe(heroSection);
    }

    document.addEventListener('visibilitychange', syncHeroVideoPlayback);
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

      const minAnimationTime = isReducedMotion ? 250 : 750;
      const startTime = Date.now();

      // Wait for hero video canplaythrough when active, capped at 4s fallback
      const videoReadyPromise = (heroVideo && !window.__heroVideoSkipped)
        ? new Promise((resolve) => {
            if (heroVideo.readyState >= 4) {
              resolve();
              return;
            }
            const onReady = () => {
              heroVideo.removeEventListener('canplaythrough', onReady);
              heroVideo.removeEventListener('error', onReady);
              resolve();
            };
            heroVideo.addEventListener('canplaythrough', onReady, { once: true });
            heroVideo.addEventListener('error', onReady, { once: true });
            setTimeout(onReady, 4000);
          })
        : Promise.resolve();

      const minDelayPromise = new Promise((resolve) => {
        const remaining = Math.max(0, minAnimationTime - (Date.now() - startTime));
        setTimeout(resolve, remaining);
      });

      // Never wait more than 4 seconds total
      const maxFallbackTimer = setTimeout(dismissSplash, 4000);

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
        prefetch: [{ source: 'list', urls: ['index.html', 'products.html', 'about.html', 'contact.html', 'schoolmate.html'] }]
      });
      document.head.appendChild(sr);
    } catch (e) {}
  }

  // =========================================================================
  // 8. Production-Ready Back Navigation & Clean History Stack
  // Prevents accumulation of subpage-to-subpage history and ensures Back
  // button always brings the user directly to the Home page at the top.
  // =========================================================================
  (function initBackNavigation() {
    const path = window.location.pathname;
    const isHome = path === '/' || path === '' || path.endsWith('/index.html') || path.endsWith('\\index.html');

    if (!isHome) {
      // 1. Trap Back action on subpages so pressing Back directly lands on Home at the top
      try {
        window.history.pushState({ citizensoftwaressubpage: true }, document.title, window.location.href);
      } catch (e) {}

      window.addEventListener('popstate', function () {
        window.location.replace('/index.html');
      });

      // 2. Intercept internal links from subpages to replace state instead of stacking history
      document.addEventListener('click', function (e) {
        const link = e.target.closest('a[href]');
        if (!link) return;
        const href = link.getAttribute('href');
        if (!href) return;

        // Skip anchors on current page, external links, telephone, mailto, whatsapp
        if (href.startsWith('#') || href.startsWith('tel:') || href.startsWith('mailto:') || href.startsWith('https://wa.me') || link.target === '_blank') {
          return;
        }

        // Check if internal relative or absolute URL
        try {
          const targetUrl = new URL(link.href, window.location.href);
          if (targetUrl.origin === window.location.origin) {
            e.preventDefault();
            // If target is home
            if (targetUrl.pathname === '/' || targetUrl.pathname.endsWith('/index.html')) {
              window.location.replace('/index.html' + targetUrl.hash);
            } else {
              // Target is another subpage: replace so history doesn't chain subpages
              window.location.replace(targetUrl.pathname + targetUrl.search + targetUrl.hash);
            }
          }
        } catch (err) {}
      });
    }
  })();

})();


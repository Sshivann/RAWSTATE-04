import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  CAPSULE_PRODUCTS,
  STOCKISTS,
  DISPATCH_MESSAGES,
  EDITORIAL_SPLITS,
  MANIFESTO_SLIDES,
  INTRO_SKIP_STORAGE_KEY,
} from './data/products.js';
import { createCartStore, mountCartDrawer } from './ui/cartDrawer.js';
import { mountCatalog } from './ui/catalog.js';
import { mountVault } from './ui/vault.js';
import { createWishlistStore } from './ui/wishlist.js';
import { mountFitVerifyModal } from './ui/fitVerify.js';
import { mountModalController } from './ui/focusTrap.js';
import { createCustomCursor } from './ui/customCursor.js';
import { createSoundEngine } from './ui/soundEngine.js';
import {
  mountAnnouncementBar,
  mountManifestoCarousel,
  mountNewsletterForm,
} from './ui/showcase.js';

function isReducedMotion() {
  try {
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  } catch {
    return false;
  }
}

function renderEditorialSplits(container, splits, onFilterClick) {
  if (!container) return;
  container.replaceChildren();
  for (const item of splits) {
    const card = document.createElement('article');
    card.className = 'editorial-split-card ui-interactive';
    card.innerHTML = `
      <img src="${item.image}" alt="${item.alt}" loading="lazy" width="900" height="560" />
      <div class="editorial-split-overlay">
        <span class="editorial-split-tag">${item.tag}</span>
        <h3 class="editorial-split-title">${item.title}</h3>
        <button type="button" class="editorial-split-cta" data-filter-target="${item.filterKey}">
          ${item.cta}
        </button>
      </div>
    `;
    card.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter-target]');
      if (btn) onFilterClick?.(btn.dataset.filterTarget);
    });
    container.appendChild(card);
  }
}

function renderStockistsGrid(container, stockists) {
  if (!container) return;
  container.replaceChildren();
  for (const door of stockists) {
    const card = document.createElement('article');
    card.className = 'stockist-card';
    card.innerHTML = `
      <div class="stockist-city">${door.city}</div>
      <div class="stockist-meta">${door.address}</div>
      <div class="stockist-meta">${door.hours}</div>
      <div class="stockist-coords">${door.coords}</div>
      <div class="stockist-status">${door.status}</div>
    `;
    container.appendChild(card);
  }
}

function dismissPreloader(instant = false) {
  const preloader = document.getElementById('preloader');
  const bar = document.querySelector('.preloader-bar');
  if (bar) bar.style.width = '100%';
  if (!preloader) return;
  if (instant) preloader.classList.add('is-skipped');
  preloader.classList.add('is-done');
  preloader.setAttribute('aria-hidden', 'true');
}

function isIntroSkippedInStorage() {
  try {
    return window.localStorage?.getItem(INTRO_SKIP_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function persistIntroSkip() {
  try {
    window.localStorage?.setItem(INTRO_SKIP_STORAGE_KEY, '1');
  } catch {
    // Ignore storage quota or security restrictions.
  }
}

/**
 * Bootstrap RAWSTATE // 04 storefront, stockists, sound, custom cursor, and scroll choreography.
 */
export function initApp() {
  const reducedMotion = isReducedMotion();
  let activeCurrency = 'USD';
  let activeFilter = 'all';

  const sound = createSoundEngine({
    toggleBtn: document.getElementById('sound-toggle'),
  });
  const cursorCtrl = createCustomCursor({
    reducedMotion,
  });

  const ticker = mountAnnouncementBar({
    textEl: document.getElementById('announcement-text'),
    prevBtn: document.getElementById('ticker-prev'),
    nextBtn: document.getElementById('ticker-next'),
    messages: DISPATCH_MESSAGES,
  });

  const vault = mountVault({
    countdownEl: document.getElementById('drop-countdown'),
    triggerBtns: [
      document.getElementById('nav-vault-btn'),
      document.getElementById('footer-vault-btn'),
      document.getElementById('footer-vault-link'),
    ],
    statusBadge: document.getElementById('vault-status-badge'),
    modal: document.getElementById('vault-modal'),
    backdrop: document.getElementById('vault-backdrop'),
    closeBtn: document.getElementById('vault-close'),
    form: document.getElementById('vault-form'),
    input: document.getElementById('vault-input'),
    feedback: document.getElementById('vault-feedback'),
  });

  const fitVerify = mountFitVerifyModal({
    modal: document.getElementById('fit-verify-modal'),
    backdrop: document.getElementById('fv-backdrop'),
    closeBtn: document.getElementById('fv-close'),
    fitTriggers: [
      document.getElementById('drop-fit-btn'),
      document.getElementById('footer-fit-btn'),
    ],
    verifyTriggers: [
      document.getElementById('drop-verify-btn'),
      document.getElementById('footer-verify-btn'),
    ],
    tabs: Array.from(document.querySelectorAll('#fit-verify-modal .fv-tab')),
    fitPanel: document.getElementById('fv-panel-fit'),
    verifyPanel: document.getElementById('fv-panel-verify'),
    unitCmBtn: document.getElementById('unit-cm'),
    unitInBtn: document.getElementById('unit-in'),
    fitTableBody: document.getElementById('fit-table-body'),
    serialForm: document.getElementById('serial-form'),
    serialInput: document.getElementById('serial-input'),
    serialResult: document.getElementById('serial-result'),
    sampleBtns: Array.from(document.querySelectorAll('[data-serial-sample]')),
  });

  const eggModal = mountModalController({
    modal: document.getElementById('easter-egg-modal'),
    backdrop: document.getElementById('egg-backdrop'),
    closeBtn: document.getElementById('egg-close'),
    focusTarget: document.getElementById('egg-close'),
  });

  const easterTriggerBtn = document.getElementById('easter-egg-trigger');
  const openEasterEgg = () => {
    sound.playWipe();
    eggModal.open(easterTriggerBtn);
  };
  easterTriggerBtn?.addEventListener('click', openEasterEgg);

  // Secret Easter egg: tapping the RS brand emblem 5 times rapidly opens the quarantined CAMO-04 schematic.
  let brandTapCount = 0;
  let brandTapTimer = null;
  const brandMark = document.querySelector('.brand-mark');
  brandMark?.addEventListener('click', () => {
    brandTapCount += 1;
    window.clearTimeout(brandTapTimer);
    brandTapTimer = window.setTimeout(() => {
      brandTapCount = 0;
    }, 1400);
    if (brandTapCount >= 5) {
      brandTapCount = 0;
      eggModal.open(brandMark);
      sound.playWipe();
    }
  });

  const cartStore = createCartStore();
  let renderCatalogGrid = () => {};

  const bagDrawer = mountCartDrawer(
    {
      drawer: document.getElementById('bag-drawer'),
      toggleBtn: document.getElementById('bag-toggle'),
      closeBtn: document.getElementById('bag-close'),
      backdrop: document.getElementById('bag-backdrop'),
      countBadge: document.getElementById('bag-count'),
      itemsContainer: document.getElementById('bag-items'),
      shippingBar: document.getElementById('bag-shipping-bar'),
      shippingText: document.getElementById('bag-shipping-text'),
      subtotalEl: document.getElementById('bag-subtotal'),
      receiptEl: document.getElementById('bag-receipt'),
      checkoutBtn: document.getElementById('checkout-btn'),
    },
    cartStore,
    vault.isUnlocked,
    () => activeCurrency,
    { onChange: () => renderCatalogGrid() }
  );

  const wishlist = createWishlistStore();
  const savedCountEl = document.getElementById('saved-count');
  const catalogGrid = document.getElementById('catalog-grid');
  const filterBtns = Array.from(document.querySelectorAll('.filter-chip[data-filter]'));

  function computeStockRemainingMap() {
    const countsInCart = new Map();
    for (const item of cartStore.getItems()) {
      countsInCart.set(item.id, (countsInCart.get(item.id) || 0) + item.qty);
    }
    const map = {};
    for (const p of CAPSULE_PRODUCTS) {
      map[p.id] = Math.max(0, p.initialStock - (countsInCart.get(p.id) || 0));
    }
    return map;
  }

  function syncSavedCount() {
    if (savedCountEl) savedCountEl.textContent = String(wishlist.getCount());
  }

  renderCatalogGrid = function updateCatalog() {
    const savedIds = wishlist.getIds();
    const stockRemaining = computeStockRemainingMap();
    const filtered = CAPSULE_PRODUCTS.filter((item) => {
      if (activeFilter === 'saved') return savedIds.includes(item.id);
      if (activeFilter === 'outerwear' || activeFilter === 'fleece') {
        return item.category === activeFilter;
      }
      return true;
    });

    for (const btn of filterBtns) {
      btn.classList.toggle('is-active', btn.dataset.filter === activeFilter);
    }

    mountCatalog(
      catalogGrid,
      filtered,
      (id, size) => {
        if ((stockRemaining[id] ?? 0) <= 0) return;
        cartStore.addItem(id, size);
        sound.playClick();
        updateCatalog();
        bagDrawer.open();
      },
      {
        savedIds,
        currency: activeCurrency,
        stockRemaining,
        onSaveToggle: (id) => {
          sound.playClick();
          wishlist.toggle(id);
          syncSavedCount();
          if (activeFilter === 'saved') updateCatalog();
        },
      }
    );
  };

  syncSavedCount();
  renderCatalogGrid();
  renderStockistsGrid(document.getElementById('stockists-grid'), STOCKISTS);

  for (const btn of filterBtns) {
    btn.addEventListener('click', () => {
      sound.playClick();
      activeFilter = btn.dataset.filter || 'all';
      renderCatalogGrid();
    });
  }

  const currencySelect = document.getElementById('currency-select');
  currencySelect?.addEventListener('change', () => {
    sound.playClick();
    activeCurrency = currencySelect.value || 'USD';
    renderCatalogGrid();
    bagDrawer.render();
  });

  const carousel = mountManifestoCarousel({
    imgEl: document.getElementById('carousel-img'),
    codeEl: document.getElementById('carousel-code'),
    titleEl: document.getElementById('carousel-title'),
    captionEl: document.getElementById('carousel-caption'),
    dotsEl: document.getElementById('carousel-dots'),
    prevBtn: document.getElementById('carousel-prev'),
    nextBtn: document.getElementById('carousel-next'),
    slides: MANIFESTO_SLIDES,
  });

  mountNewsletterForm({
    form: document.getElementById('footer-newsletter-form'),
    input: document.getElementById('footer-newsletter-input'),
    feedback: document.getElementById('footer-newsletter-feedback'),
  });

  let lenis = null;
  let tickerCallback = null;
  const scrollTriggers = [];
  const navLinks = Array.from(document.querySelectorAll('.top-nav a[data-nav]'));

  function setActiveNav(actName) {
    for (const link of navLinks) {
      link.classList.toggle('is-active', link.dataset.nav === actName);
    }
  }

  if (!reducedMotion && typeof ResizeObserver === 'function') {
    gsap.registerPlugin(ScrollTrigger);
    lenis = new Lenis({ autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    tickerCallback = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    const sectionMap = [
      { id: '#act-hero', nav: 'hero' },
      { id: '#act-drop', nav: 'drop' },
      { id: '#act-editorial', nav: 'editorial' },
      { id: '#act-vault', nav: 'vault' },
    ];
    for (const item of sectionMap) {
      const el = document.querySelector(item.id);
      if (!el) continue;
      scrollTriggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: () => setActiveNav(item.nav),
          onEnterBack: () => setActiveNav(item.nav),
        })
      );
    }
  }

  const routeWipeEl = document.getElementById('route-wipe');
  let routeWipeTimer = null;

  const triggerWipeAndJump = (target) => {
    if (!reducedMotion && routeWipeEl) {
      window.clearTimeout(routeWipeTimer);
      routeWipeEl.classList.add('is-active');
      sound.playWipe();
      routeWipeTimer = window.setTimeout(() => {
        if (lenis) lenis.scrollTo(target, { immediate: true });
        else target.scrollIntoView({ behavior: 'auto' });
        window.setTimeout(() => {
          routeWipeEl.classList.remove('is-active');
        }, 90);
      }, 110);
      return;
    }
    if (lenis) lenis.scrollTo(target);
    else target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const scrollToSection = (selector, withWipe = false) => {
    const target = document.querySelector(selector);
    if (!target) return;
    if (withWipe) {
      triggerWipeAndJump(target);
    } else if (lenis) {
      lenis.scrollTo(target);
    } else {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  document.getElementById('saved-toggle')?.addEventListener('click', () => {
    sound.playClick();
    activeFilter = 'saved';
    renderCatalogGrid();
    scrollToSection('#act-drop', true);
  });

  renderEditorialSplits(
    document.getElementById('editorial-split-grid'),
    EDITORIAL_SPLITS,
    (filterTarget) => {
      sound.playClick();
      activeFilter = filterTarget;
      renderCatalogGrid();
      scrollToSection('#act-drop', true);
    }
  );

  const anchorLinks = Array.from(document.querySelectorAll('a[href^="#act-"]'));
  for (const link of anchorLinks) {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href) return;
      e.preventDefault();
      sound.playClick();
      scrollToSection(href, true);
    });
  }

  // Remembered skippable intro preloader (dismissed cleanly on first paint).
  const skipBtn = document.getElementById('skip-preloader-btn');
  const handleSkipIntro = () => {
    persistIntroSkip();
    sound.playWipe();
    dismissPreloader(true);
  };
  skipBtn?.addEventListener('click', handleSkipIntro);
  if (isIntroSkippedInStorage() || reducedMotion) {
    dismissPreloader(true);
  } else {
    dismissPreloader();
  }

  const telemetryNote = document.getElementById('perf-telemetry-note');
  if (telemetryNote) telemetryNote.textContent = 'ZERO-3D TYPOGRAPHIC // UTC SYNC';

  const destroy = () => {
    window.clearTimeout(brandTapTimer);
    window.clearTimeout(routeWipeTimer);
    skipBtn?.removeEventListener('click', handleSkipIntro);
    easterTriggerBtn?.removeEventListener('click', openEasterEgg);
    for (const st of scrollTriggers) st.kill();
    if (tickerCallback) gsap.ticker.remove(tickerCallback);
    lenis?.destroy();
    eggModal.destroy();
    cursorCtrl?.destroy();
    sound.destroy();
    ticker.destroy();
    carousel.destroy();
    fitVerify.destroy();
    vault.destroy();
  };

  window.addEventListener('pagehide', destroy, { once: true });
  return { destroy };
}

if (typeof window !== 'undefined' && !import.meta.env?.VITEST) {
  initApp();
}

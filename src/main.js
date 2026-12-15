import './style.css';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  CAPSULE_PRODUCTS,
  MATERIAL_PRESETS,
  HOTSPOTS,
  STOCKISTS,
  DISPATCH_MESSAGES,
  EDITORIAL_SPLITS,
  MANIFESTO_SLIDES,
  INTRO_SKIP_STORAGE_KEY,
} from './data/products.js';
import {
  hasWebGL,
  isReducedMotion,
  computeCameraZ,
  createScene,
} from './scene/createScene.js';
import { createArtifact } from './scene/createArtifact.js';
import { createInteractions } from './scene/interactions.js';
import { createScrollTimeline } from './scene/scrollTimeline.js';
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

const HOTSPOT_BY_ID = new Map(HOTSPOTS.map((h) => [h.id, h]));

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

function shouldUseMobileLiteMode() {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.has('poster') || params.has('webgl')) return false;
  const isSmallScreen = typeof window.innerWidth === 'number' && window.innerWidth > 0 && window.innerWidth <= 640;
  const saveData = Boolean(window.navigator?.connection?.saveData);
  return isSmallScreen || saveData;
}

/**
 * Bootstrap RAWSTATE // 04 storefront, stockists, sound, cursor, and WebGL scene per PDF roadmap.
 */
export function initApp() {
  const reducedMotion = isReducedMotion();
  const isPosterCapture =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('poster');
  if (isPosterCapture) {
    document.body.classList.add('poster-capture');
  }

  let activeCurrency = 'USD';
  let activeFilter = 'all';

  const sound = createSoundEngine({
    toggleBtn: document.getElementById('sound-toggle'),
  });
  const cursorCtrl = createCustomCursor({
    reducedMotion: reducedMotion || isPosterCapture,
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

  // Secret Easter egg: tapping the brand emblem 5 times rapidly opens the quarantined CAMO-04 schematic.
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

  const specTabs = Array.from(document.querySelectorAll('#spec-tabs .spec-tab'));
  const hotspotPins = Array.from(document.querySelectorAll('#hotspot-layer .hotspot-pin'));
  const hotspotTitle = document.getElementById('hotspot-title');
  const hotspotDetail = document.getElementById('hotspot-detail');
  const readoutCode = document.querySelector('.spec-readout-code');

  function selectHotspot(id) {
    const spec = HOTSPOT_BY_ID.get(id);
    if (!spec) return;
    sound.playClick();
    if (readoutCode) readoutCode.textContent = `SPEC // ${spec.index}`;
    if (hotspotTitle) hotspotTitle.textContent = spec.specTitle;
    if (hotspotDetail) hotspotDetail.textContent = spec.specDetail;
    for (const tab of specTabs) {
      tab.classList.toggle('is-active', tab.dataset.hotspot === id);
    }
    for (const pin of hotspotPins) {
      pin.classList.toggle('is-active', pin.dataset.hotspot === id);
    }
  }

  for (const tab of specTabs) {
    tab.addEventListener('click', () => selectHotspot(tab.dataset.hotspot));
  }
  for (const pin of hotspotPins) {
    pin.addEventListener('click', () => selectHotspot(pin.dataset.hotspot));
  }

  // Remembered skippable intro preloader (strictly < 3s).
  const skipBtn = document.getElementById('skip-preloader-btn');
  const handleSkipIntro = () => {
    persistIntroSkip();
    sound.playWipe();
    dismissPreloader(true);
  };
  skipBtn?.addEventListener('click', handleSkipIntro);
  if (isIntroSkippedInStorage()) {
    dismissPreloader(true);
  }

  const telemetryNote = document.getElementById('perf-telemetry-note');
  const canvas = document.getElementById('webgl');
  const posterFallback = document.querySelector('.poster-fallback');
  const mobileToggleBtn = document.getElementById('mobile-3d-toggle');

  const cleanupUiOnly = () => {
    window.clearTimeout(brandTapTimer);
    window.clearTimeout(routeWipeTimer);
    skipBtn?.removeEventListener('click', handleSkipIntro);
    easterTriggerBtn?.removeEventListener('click', openEasterEgg);
    eggModal.destroy();
    cursorCtrl?.destroy();
    sound.destroy();
    ticker.destroy();
    carousel.destroy();
    fitVerify.destroy();
    vault.destroy();
  };

  if (!canvas || !hasWebGL()) {
    document.body.classList.add('no-webgl');
    if (telemetryNote) telemetryNote.textContent = 'POSTER FALLBACK // ZERO-GL MODE';
    dismissPreloader();
    return { destroy: cleanupUiOnly };
  }

  let sceneApi = null;
  let artifact = null;
  let interactions = null;
  let scrollCtrl = null;
  let io = null;
  let onResize = null;
  let syncPausedState = null;
  let tickerCallback = null;

  function bootWebGL() {
    if (sceneApi) return true;
    document.body.classList.remove('mobile-lite');

    try {
      sceneApi = createScene(canvas, {
        enableGrain: !isPosterCapture,
        reducedMotion,
      });
      artifact = createArtifact();
      sceneApi.scene.add(artifact.rig);
    } catch {
      artifact?.dispose();
      sceneApi?.dispose();
      sceneApi = null;
      artifact = null;
      document.body.classList.add('no-webgl');
      dismissPreloader();
      return false;
    }

    const hotspotLayer = document.getElementById('hotspot-layer');
    const navLinks = Array.from(document.querySelectorAll('.top-nav a[data-nav]'));
    let activeAct = 'hero';

    function handleActChange(nextAct) {
      activeAct = nextAct;
      const showHotspots = nextAct === 'deconstruct';
      if (hotspotLayer) {
        hotspotLayer.classList.toggle('is-visible', showHotspots);
        hotspotLayer.setAttribute('aria-hidden', String(!showHotspots));
      }
      for (const link of navLinks) {
        link.classList.toggle('is-active', link.dataset.nav === nextAct);
      }
    }

    interactions = createInteractions({
      camera: sceneApi.camera,
      rig: artifact.rig,
      interactables: artifact.interactables,
      hoverTarget: artifact.hoverTarget,
      labDragZone: document.getElementById('lab-drag-zone'),
      reducedMotion,
      onHotspotSelect: (id) => {
        selectHotspot(id);
        if (activeAct !== 'deconstruct') {
          scrollToSection('#act-deconstruct', true);
        }
      },
    });

    const baseCameraZ = computeCameraZ(sceneApi.camera.aspect);
    scrollCtrl = createScrollTimeline({
      artifactGroup: artifact.artifactGroup,
      parts: artifact.parts,
      camera: sceneApi.camera,
      shadowPlane: sceneApi.shadowPlane,
      baseCameraZ,
      reducedMotion,
      onActChange: handleActChange,
    });

    const projVec = new THREE.Vector3();
    const pinMap = new Map(hotspotPins.map((el) => [el.dataset.hotspot, el]));
    const labStatsEl = document.getElementById('lab-render-stats');
    let frameCounter = 0;

    function projectHotspots() {
      if (activeAct !== 'deconstruct') return;
      const w = window.innerWidth || 1440;
      const h = window.innerHeight || 900;
      for (const [key, anchor] of Object.entries(artifact.anchors)) {
        const pinEl = pinMap.get(key);
        if (!pinEl) continue;
        anchor.getWorldPosition(projVec);
        projVec.project(sceneApi.camera);
        if (projVec.z > 1) continue;
        const rawX = (projVec.x * 0.5 + 0.5) * w;
        const rawY = (-projVec.y * 0.5 + 0.5) * h;
        const x = Math.max(16, Math.min(w - 112, rawX));
        const y = Math.max(72, Math.min(h - 48, rawY));
        pinEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }
    }

    sceneApi.setLoopCallback((dt) => {
      interactions.update(dt);
      projectHotspots();
      frameCounter += 1;
      if (frameCounter === 1) {
        requestAnimationFrame(() => {
          posterFallback?.classList.add('is-hidden');
          dismissPreloader();
        });
      }
      if (frameCounter % 30 === 1 && labStatsEl) {
        const calls = sceneApi.renderer.info.render.calls;
        const tris = artifact.getTriangleCount();
        labStatsEl.textContent = `${calls} DRAW CALLS · ${tris.toLocaleString()} TRIS · AgX + GLSL GRAIN`;
      }
    });

    let canvasVisible = true;
    syncPausedState = () => {
      sceneApi.setPaused(!canvasVisible || document.hidden);
    };

    io = new IntersectionObserver(([entry]) => {
      canvasVisible = entry.isIntersecting;
      syncPausedState();
    });
    io.observe(canvas);
    document.addEventListener('visibilitychange', syncPausedState);

    onResize = () => {
      const nextZ = sceneApi.resize();
      scrollCtrl.destroy();
      scrollCtrl = createScrollTimeline({
        artifactGroup: artifact.artifactGroup,
        parts: artifact.parts,
        camera: sceneApi.camera,
        shadowPlane: sceneApi.shadowPlane,
        baseCameraZ: nextZ,
        reducedMotion,
        onActChange: handleActChange,
      });
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', onResize);

    if (telemetryNote) telemetryNote.textContent = 'LIVE 3D + GLSL GRAIN // UTC SYNC';
    return true;
  }

  if (!reducedMotion && typeof ResizeObserver === 'function') {
    gsap.registerPlugin(ScrollTrigger);
    lenis = new Lenis({ autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    tickerCallback = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);
  }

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

  const presetBtns = Array.from(document.querySelectorAll('#preset-grid .preset-btn'));
  const labActiveCode = document.getElementById('lab-active-code');
  for (const btn of presetBtns) {
    btn.addEventListener('click', () => {
      const key = btn.dataset.preset;
      const preset = MATERIAL_PRESETS[key];
      if (!preset) return;
      sound.playClick();
      artifact?.applyMaterialPreset(key);
      for (const b of presetBtns) {
        b.classList.toggle('is-active', b.dataset.preset === key);
      }
      if (labActiveCode) {
        labActiveCode.textContent = `${preset.code} — ${preset.label}`;
      }
    });
  }

  if (shouldUseMobileLiteMode()) {
    document.body.classList.add('mobile-lite');
    if (telemetryNote) telemetryNote.textContent = 'MOBILE LITE LOOP // UTC SYNC';
    if (mobileToggleBtn) {
      mobileToggleBtn.hidden = false;
      mobileToggleBtn.addEventListener('click', () => {
        sound.playWipe();
        mobileToggleBtn.hidden = true;
        bootWebGL();
      });
    }
    dismissPreloader();
  } else {
    bootWebGL();
  }

  const destroy = () => {
    if (onResize) window.removeEventListener('resize', onResize);
    if (syncPausedState) document.removeEventListener('visibilitychange', syncPausedState);
    io?.disconnect();
    if (tickerCallback) gsap.ticker.remove(tickerCallback);
    lenis?.destroy();
    scrollCtrl?.destroy();
    interactions?.destroy();
    artifact?.dispose();
    sceneApi?.dispose();
    cleanupUiOnly();
  };

  window.addEventListener('pagehide', destroy, { once: true });
  return { destroy, sceneApi, artifact };
}

if (typeof window !== 'undefined' && !import.meta.env?.VITEST) {
  initApp();
}

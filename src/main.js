import './style.css';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  CAPSULE_PRODUCTS,
  MATERIAL_PRESETS,
  HOTSPOTS,
  DISPATCH_MESSAGES,
  EDITORIAL_SPLITS,
  MANIFESTO_SLIDES,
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

function dismissPreloader() {
  const preloader = document.getElementById('preloader');
  const bar = document.querySelector('.preloader-bar');
  if (bar) bar.style.width = '100%';
  if (preloader) {
    preloader.classList.add('is-done');
    preloader.setAttribute('aria-hidden', 'true');
  }
}

/**
 * Bootstrap RAWSTATE // 04 storefront, vault, editorial showcase, and WebGL scene.
 */
export function initApp() {
  const reducedMotion = isReducedMotion();
  if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('poster')) {
    document.body.classList.add('poster-capture');
  }

  let activeCurrency = 'USD';
  let activeFilter = 'all';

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

  const cartStore = createCartStore();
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
    () => activeCurrency
  );

  const wishlist = createWishlistStore();
  const savedCountEl = document.getElementById('saved-count');
  const catalogGrid = document.getElementById('catalog-grid');
  const filterBtns = Array.from(document.querySelectorAll('.filter-chip[data-filter]'));

  function syncSavedCount() {
    if (savedCountEl) savedCountEl.textContent = String(wishlist.getCount());
  }

  function renderCatalogGrid() {
    const savedIds = wishlist.getIds();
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
        cartStore.addItem(id, size);
        bagDrawer.open();
      },
      {
        savedIds,
        currency: activeCurrency,
        onSaveToggle: (id) => {
          wishlist.toggle(id);
          syncSavedCount();
          if (activeFilter === 'saved') renderCatalogGrid();
        },
      }
    );
  }

  syncSavedCount();
  renderCatalogGrid();

  for (const btn of filterBtns) {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter || 'all';
      renderCatalogGrid();
    });
  }

  const currencySelect = document.getElementById('currency-select');
  currencySelect?.addEventListener('change', () => {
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
  const scrollToSection = (selector) => {
    const target = document.querySelector(selector);
    if (!target) return;
    if (lenis) {
      lenis.scrollTo(target);
    } else {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  document.getElementById('saved-toggle')?.addEventListener('click', () => {
    activeFilter = 'saved';
    renderCatalogGrid();
    scrollToSection('#act-drop');
  });

  renderEditorialSplits(
    document.getElementById('editorial-split-grid'),
    EDITORIAL_SPLITS,
    (filterTarget) => {
      activeFilter = filterTarget;
      renderCatalogGrid();
      scrollToSection('#act-drop');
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

  const canvas = document.getElementById('webgl');
  const posterFallback = document.querySelector('.poster-fallback');

  const cleanupUiOnly = () => {
    ticker.destroy();
    carousel.destroy();
    fitVerify.destroy();
    vault.destroy();
  };

  if (!canvas || !hasWebGL()) {
    document.body.classList.add('no-webgl');
    dismissPreloader();
    return { destroy: cleanupUiOnly };
  }

  let sceneApi = null;
  let artifact = null;
  try {
    sceneApi = createScene(canvas);
    artifact = createArtifact();
    sceneApi.scene.add(artifact.rig);
  } catch {
    artifact?.dispose();
    sceneApi?.dispose();
    document.body.classList.add('no-webgl');
    dismissPreloader();
    return { destroy: cleanupUiOnly };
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

  const interactions = createInteractions({
    camera: sceneApi.camera,
    rig: artifact.rig,
    interactables: artifact.interactables,
    hoverTarget: artifact.hoverTarget,
    labDragZone: document.getElementById('lab-drag-zone'),
    reducedMotion,
    onHotspotSelect: (id) => {
      selectHotspot(id);
      if (activeAct !== 'deconstruct') {
        scrollToSection('#act-deconstruct');
      }
    },
  });

  const baseCameraZ = computeCameraZ(sceneApi.camera.aspect);
  let scrollCtrl = createScrollTimeline({
    artifactGroup: artifact.artifactGroup,
    parts: artifact.parts,
    camera: sceneApi.camera,
    shadowPlane: sceneApi.shadowPlane,
    baseCameraZ,
    reducedMotion,
    onActChange: handleActChange,
  });

  let tickerCallback = null;
  if (!reducedMotion) {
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
      if (!href || !lenis) return;
      e.preventDefault();
      scrollToSection(href);
    });
  }

  const presetBtns = Array.from(document.querySelectorAll('#preset-grid .preset-btn'));
  const labActiveCode = document.getElementById('lab-active-code');
  const labStatsEl = document.getElementById('lab-render-stats');

  for (const btn of presetBtns) {
    btn.addEventListener('click', () => {
      const key = btn.dataset.preset;
      const preset = MATERIAL_PRESETS[key];
      if (!preset) return;
      artifact.applyMaterialPreset(key);
      for (const b of presetBtns) {
        b.classList.toggle('is-active', b.dataset.preset === key);
      }
      if (labActiveCode) {
        labActiveCode.textContent = `${preset.code} — ${preset.label}`;
      }
    });
  }

  const projVec = new THREE.Vector3();
  const pinMap = new Map(hotspotPins.map((el) => [el.dataset.hotspot, el]));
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
      labStatsEl.textContent = `${calls} DRAW CALLS · ${tris.toLocaleString()} TRIS · AgX`;
    }
  });

  let canvasVisible = true;
  const syncPausedState = () => {
    sceneApi.setPaused(!canvasVisible || document.hidden);
  };

  const io = new IntersectionObserver(([entry]) => {
    canvasVisible = entry.isIntersecting;
    syncPausedState();
  });
  io.observe(canvas);
  document.addEventListener('visibilitychange', syncPausedState);

  const onResize = () => {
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

  const destroy = () => {
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', syncPausedState);
    io.disconnect();
    if (tickerCallback) gsap.ticker.remove(tickerCallback);
    lenis?.destroy();
    scrollCtrl.destroy();
    interactions.destroy();
    artifact.dispose();
    sceneApi.dispose();
    cleanupUiOnly();
  };

  window.addEventListener('pagehide', destroy, { once: true });
  return { destroy, sceneApi, artifact };
}

if (typeof window !== 'undefined' && !import.meta.env?.VITEST) {
  initApp();
}

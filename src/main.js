import './style.css';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  CAPSULE_PRODUCTS,
  MATERIAL_PRESETS,
  HOTSPOTS,
  LOOKBOOK_FRAMES,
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

const HOTSPOT_BY_ID = new Map(HOTSPOTS.map((h) => [h.id, h]));

function renderLookbookStrip(container) {
  if (!container) return;
  container.replaceChildren();
  for (const frame of LOOKBOOK_FRAMES) {
    const figure = document.createElement('figure');
    figure.className = 'lookbook-card ui-interactive';
    figure.innerHTML = `
      <img src="${frame.image}" alt="${frame.alt}" loading="lazy" width="800" height="500" />
      <figcaption>
        <strong>${frame.code}</strong>
        <span>${frame.caption}</span>
      </figcaption>
    `;
    container.appendChild(figure);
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
 * Bootstrap RAWSTATE // 04 storefront, vault, scroll choreography, and WebGL scene.
 */
export function initApp() {
  const reducedMotion = isReducedMotion();
  if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('poster')) {
    document.body.classList.add('poster-capture');
  }

  const vault = mountVault({
    countdownEl: document.getElementById('drop-countdown'),
    triggerBtns: [
      document.getElementById('nav-vault-btn'),
      document.getElementById('footer-vault-btn'),
    ],
    statusBadge: document.getElementById('vault-status-badge'),
    modal: document.getElementById('vault-modal'),
    backdrop: document.getElementById('vault-backdrop'),
    closeBtn: document.getElementById('vault-close'),
    form: document.getElementById('vault-form'),
    input: document.getElementById('vault-input'),
    feedback: document.getElementById('vault-feedback'),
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
    vault.isUnlocked
  );

  mountCatalog(document.getElementById('catalog-grid'), CAPSULE_PRODUCTS, (id, size) => {
    cartStore.addItem(id, size);
    bagDrawer.open();
  });

  renderLookbookStrip(document.getElementById('lookbook-strip'));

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

  if (!canvas || !hasWebGL()) {
    document.body.classList.add('no-webgl');
    dismissPreloader();
    return {
      destroy: () => {
        vault.destroy();
      },
    };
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
    return {
      destroy: () => {
        vault.destroy();
      },
    };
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

  const scrollToSection = (selector) => {
    const target = document.querySelector(selector);
    if (!target) return;
    if (lenis) {
      lenis.scrollTo(target);
    } else {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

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

  let lenis = null;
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
    vault.destroy();
  };

  window.addEventListener('pagehide', destroy, { once: true });
  return { destroy, sceneApi, artifact };
}

if (typeof window !== 'undefined' && !import.meta.env?.VITEST) {
  initApp();
}

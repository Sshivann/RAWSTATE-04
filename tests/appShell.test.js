import { describe, it, expect, vi, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

beforeAll(() => {
  if (typeof window.matchMedia !== 'function') {
    window.matchMedia = (query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    });
  }
  if (typeof globalThis.IntersectionObserver !== 'function') {
    globalThis.IntersectionObserver = class {
      observe() {}
      disconnect() {}
    };
  }
});

describe('5-Act App Shell & Fallback Bootstrap', () => {
  it('contains required structural landmarks, accessibility tags, and poster fallback', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = html;

    const canvas = document.getElementById('webgl');
    expect(canvas).toBeTruthy();
    expect(canvas.getAttribute('role')).toBe('img');
    expect(canvas.getAttribute('aria-label')).toContain('RAWSTATE');

    expect(document.querySelector('.poster-fallback img[src="/images/hero-poster.png"]')).toBeTruthy();
    expect(document.querySelector('#preloader .preloader-bar')).toBeTruthy();

    for (const id of ['act-hero', 'act-deconstruct', 'act-lab', 'act-drop', 'act-vault']) {
      expect(document.getElementById(id)).toBeTruthy();
    }

    for (const id of [
      'announcement-bar',
      'saved-toggle',
      'hotspot-layer',
      'lab-drag-zone',
      'catalog-grid',
      'act-editorial',
      'manifesto-carousel',
      'footer-newsletter-form',
      'currency-select',
      'bag-drawer',
      'vault-modal',
      'fit-verify-modal',
    ]) {
      expect(document.getElementById(id)).toBeTruthy();
    }

    expect(document.getElementById('act-drop').classList.contains('gallery-brutalist')).toBe(true);
    expect(document.getElementById('act-drop').classList.contains('goth-crypt')).toBe(false);
    expect(html).toMatch(/Barlow\+Condensed|Space\+Grotesk/);
    expect(html).toMatch(/JetBrains\+Mono/);
    expect(html).not.toMatch(/UnifrakturMaguntia/);

    expect(document.getElementById('skip-preloader-btn')).toBeTruthy();
    expect(document.getElementById('sound-toggle')).toBeTruthy();
    expect(document.getElementById('stockists-grid')).toBeTruthy();
    expect(document.getElementById('easter-egg-modal')).toBeTruthy();
    expect(document.getElementById('mobile-3d-toggle')).toBeTruthy();

    expect(document.querySelector('.brand-mark svg.brand-crest')).toBeTruthy();
    expect(document.querySelectorAll('.brand-mark svg.brand-crest path').length).toBeGreaterThanOrEqual(4);
    expect(document.querySelector('.brand-mark .brand-title-word')?.textContent).toContain('RAWSTATE');
    expect(document.querySelector('.hero-brand-banner svg.hero-crest-icon')).toBeTruthy();
    expect(document.querySelector('.footer-brand svg.brand-crest')).toBeTruthy();
    expect(document.getElementById('hotspot-layer').getAttribute('aria-hidden')).toBe('true');
    const css = fs.readFileSync(path.resolve(process.cwd(), 'src/style.css'), 'utf-8');
    expect(css).toMatch(/--bg-primary:\s*#0a0a0a/i);
    expect(css).toMatch(/--accent:\s*#ff5a36/i);
    expect(css).not.toMatch(/#c91e32/i);
    expect(css).toMatch(/clip-path:\s*inset\(/i);
    expect(css).toMatch(/#hotspot-layer\s*\{[^}]*visibility:\s*hidden/s);
    expect(css).toMatch(/#hotspot-layer\.is-visible\s*\{[^}]*visibility:\s*visible/s);
  });

  it('boots cleanly into .no-webgl fallback when WebGL is unavailable and renders commerce UI', async () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = html;

    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = () => null;

    try {
      const { initApp } = await import('../src/main.js');
      const app = initApp();

      expect(document.body.classList.contains('no-webgl')).toBe(true);
      expect(document.querySelectorAll('#catalog-grid .product-card')).toHaveLength(4);
      expect(document.querySelectorAll('#act-editorial .editorial-split-card')).toHaveLength(2);
      expect(document.getElementById('preloader').classList.contains('is-done')).toBe(true);

      app.destroy();
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
    }
  });

  it('falls back to .no-webgl and dismisses #preloader if WebGLRenderer creation throws', async () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = html;

    const origGetContext = HTMLCanvasElement.prototype.getContext;
    // Probe succeeds, then Three WebGLRenderer fails because fake context lacks WebGL APIs.
    HTMLCanvasElement.prototype.getContext = (type) => (type === 'webgl2' ? {} : null);

    try {
      const { initApp } = await import('../src/main.js');
      const app = initApp();

      expect(document.body.classList.contains('no-webgl')).toBe(true);
      expect(document.getElementById('preloader').classList.contains('is-done')).toBe(true);
      app.destroy();
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
    }
  });
});

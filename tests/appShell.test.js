import { describe, it, expect, beforeAll } from 'vitest';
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

describe('Streamlined Brutalist App Shell (Zero 3D Module)', () => {
  it('contains pure typographic Hero -> Drop -> Editorial -> World landmarks without 3D elements', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = html;

    // 3D DOM elements & sections are completely removed.
    for (const removedId of [
      'webgl',
      'hotspot-layer',
      'act-deconstruct',
      'act-lab',
      'lab-drag-zone',
      'mobile-3d-toggle',
    ]) {
      expect(document.getElementById(removedId)).toBeNull();
    }
    expect(document.querySelector('.poster-fallback')).toBeNull();

    for (const id of ['act-hero', 'act-drop', 'act-editorial', 'act-vault']) {
      expect(document.getElementById(id)).toBeTruthy();
    }

    for (const id of [
      'preloader',
      'skip-preloader-btn',
      'route-wipe',
      'announcement-bar',
      'sound-toggle',
      'saved-toggle',
      'catalog-grid',
      'manifesto-carousel',
      'stockists-grid',
      'footer-newsletter-form',
      'currency-select',
      'bag-drawer',
      'vault-modal',
      'fit-verify-modal',
      'easter-egg-modal',
    ]) {
      expect(document.getElementById(id)).toBeTruthy();
    }

    expect(document.getElementById('act-drop').classList.contains('gallery-brutalist')).toBe(true);
    expect(html).toMatch(/Barlow\+Condensed|Space\+Grotesk/);
    expect(html).toMatch(/JetBrains\+Mono/);

    expect(document.querySelector('.brand-mark svg.brand-crest')).toBeTruthy();
    expect(document.querySelectorAll('.brand-mark svg.brand-crest path').length).toBeGreaterThanOrEqual(4);
    expect(document.querySelector('.brand-mark .brand-title-word')?.textContent).toContain('RAWSTATE');
    expect(document.querySelector('.hero-brand-banner svg.hero-crest-icon')).toBeTruthy();
    expect(document.querySelector('.footer-brand svg.brand-crest')).toBeTruthy();

    const css = fs.readFileSync(path.resolve(process.cwd(), 'src/style.css'), 'utf-8');
    expect(css).toMatch(/--bg-primary:\s*#0a0a0a/i);
    expect(css).toMatch(/--accent:\s*#ff5a36/i);
    expect(css).toMatch(/clip-path:\s*inset\(/i);
  });

  it('boots cleanly without WebGL and renders catalog, editorial, stockists, and dismisses preloader', async () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = html;

    const { initApp } = await import('../src/main.js');
    const app = initApp();

    expect(document.querySelectorAll('#catalog-grid .product-card')).toHaveLength(4);
    expect(document.querySelectorAll('#act-editorial .editorial-split-card')).toHaveLength(2);
    expect(document.querySelectorAll('#stockists-grid .stockist-card')).toHaveLength(4);
    expect(document.getElementById('preloader').classList.contains('is-done')).toBe(true);

    app.destroy();
  });
});

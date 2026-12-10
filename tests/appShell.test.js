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
      'hotspot-layer',
      'lab-drag-zone',
      'catalog-grid',
      'lookbook-strip',
      'bag-drawer',
      'vault-modal',
    ]) {
      expect(document.getElementById(id)).toBeTruthy();
    }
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
      expect(document.querySelectorAll('#lookbook-strip .lookbook-card')).toHaveLength(2);
      expect(document.getElementById('preloader').classList.contains('is-done')).toBe(true);

      app.destroy();
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
    }
  });
});

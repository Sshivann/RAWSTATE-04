import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CAPSULE_PRODUCTS, STOCKISTS } from '../src/data/products.js';
import { computeSharedDropEndMs } from '../src/ui/vault.js';
import { mountCatalog } from '../src/ui/catalog.js';
import { createCustomCursor } from '../src/ui/customCursor.js';
import { createSoundEngine } from '../src/ui/soundEngine.js';

describe('Beyond the Drop PDF Roadmap Features', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.body.className = '';
  });

  it('defines SKU edition scarcity limits and global stockist doors', () => {
    expect(STOCKISTS.length).toBeGreaterThanOrEqual(4);
    for (const door of STOCKISTS) {
      expect(door.city).toBeTruthy();
      expect(door.address).toBeTruthy();
      expect(door.status).toBeTruthy();
    }

    for (const item of CAPSULE_PRODUCTS) {
      expect(item.initialStock).toBeGreaterThan(0);
      expect(item.totalEdition).toBeGreaterThanOrEqual(item.initialStock);
    }
  });

  it('anchors drop countdown deterministically across separate clients at the same UTC epoch', () => {
    const fixedNow = Date.UTC(2026, 11, 15, 6, 0, 0);
    const endA = computeSharedDropEndMs(fixedNow);
    const endB = computeSharedDropEndMs(fixedNow + 1000);
    expect(endA).toBeGreaterThan(fixedNow);
    expect(endA).toBe(endB);
  });

  it('tracks live remaining stock per SKU in the catalog grid and disables sold-out adds', () => {
    const grid = document.createElement('div');
    const onAdd = vi.fn();
    const first = CAPSULE_PRODUCTS[0];
    const second = CAPSULE_PRODUCTS[1];

    mountCatalog(grid, [first, second], onAdd, {
      stockRemaining: {
        [first.id]: 4,
        [second.id]: 0,
      },
    });

    const cards = grid.querySelectorAll('.product-card');
    expect(cards[0].textContent).toContain('4 /');
    expect(cards[1].textContent).toContain('SOLD OUT');

    cards[1].querySelector('.add-bag-btn').click();
    expect(onAdd).not.toHaveBeenCalled();

    cards[0].querySelector('.add-bag-btn').click();
    expect(onAdd).toHaveBeenCalledWith(first.id, 'L');
  });

  it('skips branded custom cursor on touch/coarse devices and mounts safely on fine pointer desktop', () => {
    const touchCursor = createCustomCursor({
      isFinePointer: false,
      reducedMotion: false,
    });
    expect(touchCursor).toBeNull();
    expect(document.querySelector('.custom-cursor')).toBeNull();

    const desktopCursor = createCustomCursor({
      isFinePointer: true,
      reducedMotion: false,
    });
    expect(desktopCursor).toBeTruthy();
    expect(document.querySelector('.custom-cursor')).toBeTruthy();
    expect(document.body.classList.contains('has-custom-cursor')).toBe(true);

    desktopCursor.destroy();
    expect(document.querySelector('.custom-cursor')).toBeNull();
    expect(document.body.classList.contains('has-custom-cursor')).toBe(false);
  });

  it('starts sound muted by default and toggles cleanly without requiring AudioContext', () => {
    const btn = document.createElement('button');
    document.body.appendChild(btn);

    const sound = createSoundEngine({ toggleBtn: btn });
    expect(sound.isEnabled()).toBe(false);
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.textContent).toContain('SFX: OFF');

    sound.playClick();
    sound.toggle();
    expect(sound.isEnabled()).toBe(true);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.textContent).toContain('SFX: ON');

    sound.destroy();
  });

  it('activates mobile-lite loop mode on narrow mobile viewports (<= 640px) without loading heavy WebGL', async () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
    document.documentElement.innerHTML = html;

    const origWidth = window.innerWidth;
    const origMatchMedia = window.matchMedia;
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    const origIO = globalThis.IntersectionObserver;

    Object.defineProperty(window, 'innerWidth', { value: 390, configurable: true });
    window.matchMedia = () => ({
      matches: false,
      media: '',
      addEventListener: () => {},
      removeEventListener: () => {},
    });
    HTMLCanvasElement.prototype.getContext = (type) => (type === 'webgl2' ? {} : null);
    globalThis.IntersectionObserver = class {
      observe() {}
      disconnect() {}
    };

    try {
      const { initApp } = await import('../src/main.js');
      const app = initApp();

      expect(document.body.classList.contains('mobile-lite')).toBe(true);
      expect(document.body.classList.contains('has-custom-cursor')).toBe(false);
      expect(document.getElementById('mobile-3d-toggle').hidden).toBe(false);

      app.destroy();
    } finally {
      Object.defineProperty(window, 'innerWidth', { value: origWidth, configurable: true });
      window.matchMedia = origMatchMedia;
      HTMLCanvasElement.prototype.getContext = origGetContext;
      globalThis.IntersectionObserver = origIO;
    }
  });
});

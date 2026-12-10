import { describe, it, expect } from 'vitest';
import {
  CAPSULE_PRODUCTS,
  MATERIAL_PRESETS,
  HOTSPOTS,
  LOOKBOOK_FRAMES,
  VAULT_CODE,
  SHIPPING_THRESHOLD,
} from '../src/data/products.js';

describe('Capsule 04 catalog & scene data', () => {
  it('defines 4 distinct capsule garments with S-XL sizes and local image paths', () => {
    expect(CAPSULE_PRODUCTS).toHaveLength(4);
    for (const item of CAPSULE_PRODUCTS) {
      expect(item.sizes).toEqual(['S', 'M', 'L', 'XL']);
      expect(item.image).toMatch(/^\/images\/.+\.png$/);
      expect(item.price).toBeGreaterThan(0);
    }
  });

  it('defines 4 material presets, 3 hotspots, and 2 lookbook frames', () => {
    expect(Object.keys(MATERIAL_PRESETS)).toEqual(['obsidian', 'chrome', 'vermilion', 'holo']);
    expect(HOTSPOTS).toHaveLength(3);
    expect(LOOKBOOK_FRAMES).toHaveLength(2);
    expect(VAULT_CODE).toBe('RAW04');
    expect(SHIPPING_THRESHOLD).toBe(300);
  });
});

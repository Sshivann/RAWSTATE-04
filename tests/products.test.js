import { describe, it, expect } from 'vitest';
import {
  CAPSULE_PRODUCTS,
  STOCKISTS,
  LOOKBOOK_FRAMES,
  DISPATCH_MESSAGES,
  EDITORIAL_SPLITS,
  MANIFESTO_SLIDES,
  FIT_PROFILES,
  verifySerialCode,
  formatPrice,
  VAULT_CODE,
  SHIPPING_THRESHOLD,
} from '../src/data/products.js';

describe('Capsule 04 catalog, stockists & fit data', () => {
  it('defines 4 distinct capsule garments with S-XL sizes, scarcity counts, fitSpecs, and local images', () => {
    expect(CAPSULE_PRODUCTS).toHaveLength(4);
    for (const item of CAPSULE_PRODUCTS) {
      expect(item.sizes).toEqual(['S', 'M', 'L', 'XL']);
      expect(item.image).toMatch(/^\/images\/.+\.png$/);
      expect(item.price).toBeGreaterThan(0);
      expect(item.initialStock).toBeGreaterThan(0);
      expect(item.fitSpecs).toBeTruthy();
      expect(item.fitSpecs.silhouette).toBeTruthy();
    }
  });

  it('defines 4 stockists, 2 lookbook frames, editorial splits, manifesto slides, and fit profiles', () => {
    expect(STOCKISTS).toHaveLength(4);
    expect(LOOKBOOK_FRAMES).toHaveLength(2);
    expect(DISPATCH_MESSAGES.length).toBeGreaterThanOrEqual(3);
    expect(EDITORIAL_SPLITS).toHaveLength(2);
    expect(MANIFESTO_SLIDES).toHaveLength(3);
    expect(FIT_PROFILES.length).toBeGreaterThanOrEqual(3);
    expect(VAULT_CODE).toBe('RAW04');
    expect(SHIPPING_THRESHOLD).toBe(300);
  });

  it('verifies RS-04 serial numbers and formats currencies cleanly', () => {
    const valid = verifySerialCode('rs04-042');
    expect(valid).toBeTruthy();
    expect(valid.serial).toBe('RS04-042');
    expect(valid.status).toBe('AUTHENTICATED');

    expect(verifySerialCode('FAKE-123')).toBeNull();
    expect(verifySerialCode('')).toBeNull();

    expect(formatPrice(240, 'USD')).toBe('$240');
    expect(formatPrice(240, 'EUR')).toMatch(/^€\d+/);
    expect(formatPrice(240, 'JPY')).toMatch(/^¥[\d,]+/);
  });
});

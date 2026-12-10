import { CAPSULE_PRODUCTS, WISHLIST_STORAGE_KEY } from '../data/products.js';

const VALID_IDS = new Set(CAPSULE_PRODUCTS.map((p) => p.id));

function getSafeStorage(customStorage) {
  if (customStorage) return customStorage;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function sanitizeIds(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  for (const id of raw) {
    if (typeof id === 'string' && VALID_IDS.has(id)) {
      seen.add(id);
    }
  }
  return Array.from(seen);
}

/**
 * Create a persistent Saved/Wishlist store backed by Storage.
 */
export function createWishlistStore(customStorage = null) {
  const storage = getSafeStorage(customStorage);
  let ids = [];

  if (storage) {
    try {
      const saved = storage.getItem(WISHLIST_STORAGE_KEY);
      if (saved) ids = sanitizeIds(JSON.parse(saved));
    } catch {
      ids = [];
    }
  }

  function persist() {
    if (!storage) return;
    try {
      storage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Ignore storage write failures.
    }
  }

  function toggle(id) {
    if (!VALID_IDS.has(id)) return false;
    if (ids.includes(id)) {
      ids = ids.filter((item) => item !== id);
      persist();
      return false;
    }
    ids.push(id);
    persist();
    return true;
  }

  return {
    toggle,
    has: (id) => ids.includes(id),
    getIds: () => [...ids],
    getCount: () => ids.length,
  };
}

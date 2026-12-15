import {
  CAPSULE_PRODUCTS,
  SHIPPING_THRESHOLD,
  BAG_STORAGE_KEY,
  formatPrice,
} from '../data/products.js';
import { handleFocusTrapTab } from './focusTrap.js';

const PRODUCT_BY_ID = new Map(CAPSULE_PRODUCTS.map((p) => [p.id, p]));

/**
 * Resolve the browser localStorage safely when available.
 */
function getSafeStorage(customStorage) {
  if (customStorage) return customStorage;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Sanitize raw deserialized cart entries against the known product catalog.
 */
function sanitizeCartItems(raw) {
  if (!Array.isArray(raw)) return [];
  const clean = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const product = PRODUCT_BY_ID.get(entry.id);
    if (!product) continue;
    if (!product.sizes.includes(entry.size)) continue;
    const qty = Number.isInteger(entry.qty) ? entry.qty : parseInt(entry.qty, 10);
    if (!Number.isFinite(qty) || qty <= 0) continue;
    const existing = clean.find((item) => item.id === entry.id && item.size === entry.size);
    if (existing) {
      existing.qty += qty;
    } else {
      clean.push({ id: entry.id, size: entry.size, qty });
    }
  }
  return clean;
}

/**
 * Create a persistent Capsule 04 cart store backed by Storage.
 */
export function createCartStore(customStorage = null) {
  const storage = getSafeStorage(customStorage);
  let items = [];

  if (storage) {
    try {
      const saved = storage.getItem(BAG_STORAGE_KEY);
      if (saved) items = sanitizeCartItems(JSON.parse(saved));
    } catch {
      items = [];
    }
  }

  function persist() {
    if (!storage) return;
    try {
      storage.setItem(BAG_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota/storage errors in restricted environments.
    }
  }

  function getItems() {
    return items.map((item) => ({ ...item }));
  }

  function addItem(id, size) {
    const product = PRODUCT_BY_ID.get(id);
    if (!product || !product.sizes.includes(size)) return getItems();
    const existing = items.find((item) => item.id === id && item.size === size);
    if (existing) {
      existing.qty += 1;
    } else {
      items.push({ id, size, qty: 1 });
    }
    persist();
    return getItems();
  }

  function updateQty(id, size, delta) {
    const idx = items.findIndex((item) => item.id === id && item.size === size);
    if (idx === -1) return getItems();
    const nextQty = items[idx].qty + delta;
    if (nextQty <= 0) {
      items.splice(idx, 1);
    } else {
      items[idx].qty = nextQty;
    }
    persist();
    return getItems();
  }

  function removeItem(id, size) {
    items = items.filter((item) => !(item.id === id && item.size === size));
    persist();
    return getItems();
  }

  function clear() {
    items = [];
    persist();
    return [];
  }

  function getSummary() {
    let count = 0;
    let subtotal = 0;
    for (const item of items) {
      const product = PRODUCT_BY_ID.get(item.id);
      if (!product) continue;
      count += item.qty;
      subtotal += product.price * item.qty;
    }
    const remainingForFreeShipping = Math.max(0, SHIPPING_THRESHOLD - subtotal);
    const shippingProgress = Math.min(100, Math.round((subtotal / SHIPPING_THRESHOLD) * 100));
    return {
      count,
      subtotal,
      remainingForFreeShipping,
      shippingProgress,
    };
  }

  return { getItems, addItem, updateQty, removeItem, clear, getSummary };
}

/**
 * Generate a formatted demo reservation code for completed checkout.
 */
function buildReservationCode() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `RS04-${num}`;
}

/**
 * Mount the slide-over Bag Drawer UI and wire quantity/checkout events.
 */
export function mountCartDrawer(
  elements,
  store,
  getVaultStatus = () => false,
  getCurrency = () => 'USD',
  options = {}
) {
  const { onChange = null } = options;
  const {
    drawer,
    toggleBtn,
    closeBtn,
    backdrop,
    countBadge,
    itemsContainer,
    shippingBar,
    shippingText,
    subtotalEl,
    receiptEl,
    checkoutBtn,
  } = elements;

  function render() {
    const items = store.getItems();
    const summary = store.getSummary();
    const currency = getCurrency();

    if (countBadge) countBadge.textContent = String(summary.count);
    if (subtotalEl) subtotalEl.textContent = formatPrice(summary.subtotal, currency);
    if (shippingBar) shippingBar.style.width = `${summary.shippingProgress}%`;
    if (shippingText) {
      shippingText.textContent =
        summary.remainingForFreeShipping === 0
          ? 'COMPLIMENTARY EXPRESS DISPATCH UNLOCKED'
          : `ADD ${formatPrice(summary.remainingForFreeShipping, currency)} FOR FREE EXPRESS DISPATCH`;
    }
    if (checkoutBtn) checkoutBtn.disabled = summary.count === 0;

    if (!itemsContainer) return;
    itemsContainer.replaceChildren();

    if (items.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'bag-empty';
      empty.textContent = 'YOUR BAG IS EMPTY // SELECT A CAPSULE PIECE';
      itemsContainer.appendChild(empty);
      return;
    }

    for (const item of items) {
      const product = PRODUCT_BY_ID.get(item.id);
      if (!product) continue;

      const row = document.createElement('div');
      row.className = 'bag-item';
      row.innerHTML = `
        <img src="${product.image}" alt="${product.title}" class="bag-item-thumb" width="64" height="80" />
        <div class="bag-item-meta">
          <div class="bag-item-title">${product.title}</div>
          <div class="bag-item-sub">${product.colorway} // SIZE ${item.size}</div>
          <div class="bag-item-controls">
            <button type="button" class="qty-btn" data-action="dec" data-id="${item.id}" data-size="${item.size}" aria-label="Decrease quantity">-</button>
            <span class="qty-val">${item.qty}</span>
            <button type="button" class="qty-btn" data-action="inc" data-id="${item.id}" data-size="${item.size}" aria-label="Increase quantity">+</button>
            <button type="button" class="remove-btn" data-action="remove" data-id="${item.id}" data-size="${item.size}">REMOVE</button>
          </div>
        </div>
        <div class="bag-item-price">${formatPrice(product.price * item.qty, currency)}</div>
      `;
      itemsContainer.appendChild(row);
    }
  }

  let lastFocusedEl = null;

  function open() {
    if (!drawer) return;
    lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (receiptEl) receiptEl.textContent = '';
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    render();
    closeBtn?.focus?.();
  }

  function close() {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    lastFocusedEl?.focus?.();
    lastFocusedEl = null;
  }

  itemsContainer?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const { action, id, size } = btn.dataset;
    if (action === 'inc') {
      const product = PRODUCT_BY_ID.get(id);
      const totalInBag = store
        .getItems()
        .filter((i) => i.id === id)
        .reduce((acc, i) => acc + i.qty, 0);
      if (!product || totalInBag < product.initialStock) {
        store.updateQty(id, size, 1);
      }
    }
    if (action === 'dec') store.updateQty(id, size, -1);
    if (action === 'remove') store.removeItem(id, size);
    render();
    onChange?.();
  });

  checkoutBtn?.addEventListener('click', () => {
    const summary = store.getSummary();
    if (summary.count === 0) return;
    const orderCode = buildReservationCode();
    const priorityTag = getVaultStatus() ? ' // PRIORITY DISPATCH' : '';
    store.clear();
    render();
    onChange?.();
    if (receiptEl) {
      receiptEl.textContent = `DROP RESERVATION CONFIRMED // ORDER #${orderCode}${priorityTag}`;
    }
  });

  toggleBtn?.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  backdrop?.addEventListener('click', close);

  window.addEventListener('keydown', (e) => {
    if (!drawer?.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      close();
      return;
    }
    handleFocusTrapTab(e, drawer.querySelector('.drawer-panel') || drawer);
  });

  render();

  return { open, close, render };
}

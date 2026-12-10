import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createCartStore, mountCartDrawer } from '../src/ui/cartDrawer.js';
import { mountCatalog } from '../src/ui/catalog.js';
import { mountVault, formatCountdown, validateVaultInput } from '../src/ui/vault.js';
import { CAPSULE_PRODUCTS, BAG_STORAGE_KEY, VAULT_STORAGE_KEY } from '../src/data/products.js';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

describe('Cart store & Drawer (Review Focus #1 & #5)', () => {
  it('filters out corrupted JSON, unknown IDs, invalid sizes, and non-positive quantities', () => {
    const brokenStorage = createMemoryStorage({ [BAG_STORAGE_KEY]: '{not-valid-json' });
    expect(createCartStore(brokenStorage).getItems()).toEqual([]);

    const mixedStorage = createMemoryStorage({
      [BAG_STORAGE_KEY]: JSON.stringify([
        { id: 'unknown-item', size: 'L', qty: 1 },
        { id: 'rs04-hoodie', size: 'XXXL', qty: 2 },
        { id: 'rs04-hoodie', size: 'M', qty: 0 },
        { id: 'rs04-hoodie', size: 'S', qty: -3 },
        { id: 'rs04-hoodie', size: 'L', qty: 2 },
      ]),
    });
    const store = createCartStore(mixedStorage);
    expect(store.getItems()).toEqual([{ id: 'rs04-hoodie', size: 'L', qty: 2 }]);
  });

  it('merges identical items, clamps removals cleanly, and computes shipping threshold', () => {
    const store = createCartStore(createMemoryStorage());
    store.addItem('rs04-tee', 'M');
    expect(store.getSummary()).toEqual({
      count: 1,
      subtotal: 115,
      remainingForFreeShipping: 185,
      shippingProgress: Math.round((115 / 300) * 100),
    });

    store.addItem('rs04-tee', 'M');
    expect(store.getItems()).toEqual([{ id: 'rs04-tee', size: 'M', qty: 2 }]);

    store.addItem('rs04-hoodie', 'L');
    expect(store.getSummary()).toEqual({
      count: 3,
      subtotal: 470,
      remainingForFreeShipping: 0,
      shippingProgress: 100,
    });

    store.updateQty('rs04-tee', 'M', -5);
    expect(store.getItems()).toEqual([{ id: 'rs04-hoodie', size: 'L', qty: 1 }]);
    store.removeItem('rs04-hoodie', 'L');
    expect(store.getSummary().subtotal).toBe(0);
    expect(store.getSummary().count).toBe(0);
  });

  it('disables checkout on empty bag and stamps Priority Dispatch only when Vault unlocked', () => {
    document.body.innerHTML = `
      <button id="bag-toggle">BAG (<span id="bag-count">0</span>)</button>
      <aside id="bag-drawer" aria-hidden="true">
        <button id="bag-close"></button>
        <div id="bag-backdrop"></div>
        <div id="bag-items"></div>
        <div id="bag-shipping-bar"></div>
        <div id="bag-shipping-text"></div>
        <div id="bag-subtotal">$0</div>
        <div id="bag-receipt"></div>
        <button id="checkout-btn">RESERVE DROP</button>
      </aside>
    `;

    const elements = {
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
    };

    let vaultUnlocked = false;
    const store = createCartStore(createMemoryStorage());
    const drawer = mountCartDrawer(elements, store, () => vaultUnlocked);

    expect(elements.checkoutBtn.disabled).toBe(true);

    store.addItem('rs04-shell', 'L');
    drawer.render();
    expect(elements.checkoutBtn.disabled).toBe(false);
    expect(elements.countBadge.textContent).toBe('1');
    expect(elements.subtotalEl.textContent).toBe('$420');

    elements.checkoutBtn.click();
    expect(elements.receiptEl.textContent).toMatch(/ORDER #RS04-/);
    expect(elements.receiptEl.textContent).not.toMatch(/PRIORITY DISPATCH/);
    expect(store.getSummary().count).toBe(0);

    vaultUnlocked = true;
    store.addItem('rs04-cargo', 'M');
    drawer.render();
    elements.checkoutBtn.click();
    expect(elements.receiptEl.textContent).toMatch(/ORDER #RS04-/);
    expect(elements.receiptEl.textContent).toMatch(/PRIORITY DISPATCH/);
  });

  it('traps Tab focus inside Bag Drawer and restores focus to opener on close', () => {
    document.body.innerHTML = `
      <button id="bag-toggle">BAG (<span id="bag-count">0</span>)</button>
      <aside id="bag-drawer" aria-hidden="true">
        <div id="bag-backdrop"></div>
        <div class="drawer-panel">
          <button id="bag-close">X</button>
          <div id="bag-items"></div>
          <div id="bag-shipping-bar"></div>
          <div id="bag-shipping-text"></div>
          <div id="bag-subtotal">$0</div>
          <div id="bag-receipt"></div>
          <button id="checkout-btn">RESERVE DROP</button>
        </div>
      </aside>
    `;

    const toggleBtn = document.getElementById('bag-toggle');
    const closeBtn = document.getElementById('bag-close');
    const checkoutBtn = document.getElementById('checkout-btn');
    const store = createCartStore(createMemoryStorage());
    store.addItem('rs04-tee', 'M');

    const drawer = mountCartDrawer(
      {
        drawer: document.getElementById('bag-drawer'),
        toggleBtn,
        closeBtn,
        backdrop: document.getElementById('bag-backdrop'),
        countBadge: document.getElementById('bag-count'),
        itemsContainer: document.getElementById('bag-items'),
        shippingBar: document.getElementById('bag-shipping-bar'),
        shippingText: document.getElementById('bag-shipping-text'),
        subtotalEl: document.getElementById('bag-subtotal'),
        receiptEl: document.getElementById('bag-receipt'),
        checkoutBtn,
      },
      store,
      () => false
    );

    toggleBtn.focus();
    drawer.open();
    expect(document.activeElement).toBe(closeBtn);

    // Shift+Tab from first focusable wraps to last focusable (#checkout-btn).
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, cancelable: true }));
    expect(document.activeElement).toBe(checkoutBtn);

    // Tab from last focusable wraps back to first focusable (#bag-close).
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: false, cancelable: true }));
    expect(document.activeElement).toBe(closeBtn);

    drawer.close();
    expect(document.activeElement).toBe(toggleBtn);
  });
});

describe('Catalog UI', () => {
  it('renders 4 products and emits selected size on ADD TO BAG', () => {
    document.body.innerHTML = `<div id="catalog-grid"></div>`;
    const grid = document.getElementById('catalog-grid');
    const onAdd = vi.fn();

    mountCatalog(grid, CAPSULE_PRODUCTS, onAdd);
    const cards = grid.querySelectorAll('.product-card');
    expect(cards).toHaveLength(4);

    const xlBtn = cards[0].querySelector('[data-size="XL"]');
    xlBtn.click();
    cards[0].querySelector('.add-bag-btn').click();

    expect(onAdd).toHaveBeenCalledWith('rs04-hoodie', 'XL');
  });
});

describe('Vault 04 UI & Countdown', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('formats countdowns cleanly and clamps negative values to zero', () => {
    const ms = (2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000;
    expect(formatCountdown(ms)).toBe('02:03:04:05');
    expect(formatCountdown(-1000)).toBe('00:00:00:00');
  });

  it('validates RAW04 code (case-insensitive) and email addresses', () => {
    expect(validateVaultInput('raw04')).toBe(true);
    expect(validateVaultInput('  RAW04 ')).toBe(true);
    expect(validateVaultInput('archive@rawstate.io')).toBe(true);
    expect(validateVaultInput('bad')).toBe(false);
    expect(validateVaultInput('')).toBe(false);
  });

  it('recovers from corrupted vault storage and unlocks via RAW04 submission', () => {
    document.body.innerHTML = `
      <span id="drop-countdown"></span>
      <button id="vault-trigger"></button>
      <div id="vault-status-badge"></div>
      <div id="vault-modal" aria-hidden="true">
        <div id="vault-backdrop"></div>
        <button id="vault-close"></button>
        <form id="vault-form">
          <input id="vault-input" />
          <button type="submit">UNLOCK</button>
        </form>
        <p id="vault-feedback"></p>
      </div>
    `;

    const storage = createMemoryStorage({ [VAULT_STORAGE_KEY]: 'corrupted-json' });
    const elements = {
      countdownEl: document.getElementById('drop-countdown'),
      triggerBtns: [document.getElementById('vault-trigger')],
      statusBadge: document.getElementById('vault-status-badge'),
      modal: document.getElementById('vault-modal'),
      backdrop: document.getElementById('vault-backdrop'),
      closeBtn: document.getElementById('vault-close'),
      form: document.getElementById('vault-form'),
      input: document.getElementById('vault-input'),
      feedback: document.getElementById('vault-feedback'),
    };

    const vault = mountVault(elements, storage);
    const subscriber = vi.fn();
    vault.subscribe(subscriber);

    expect(vault.isUnlocked()).toBe(false);
    expect(elements.countdownEl.textContent).toMatch(/^\d{2}:\d{2}:\d{2}:\d{2}$/);

    elements.input.value = 'nope';
    elements.form.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(vault.isUnlocked()).toBe(false);

    elements.input.value = 'raw04';
    elements.form.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(vault.isUnlocked()).toBe(true);
    expect(elements.statusBadge.textContent).toMatch(/ACCESS GRANTED \/\/ PRIORITY DISPATCH/);
    expect(subscriber).toHaveBeenCalledWith(true);

    vault.destroy();
    vi.useRealTimers();
  });

  it('traps Tab focus inside Vault Modal and restores focus to opener on Escape', () => {
    document.body.innerHTML = `
      <span id="drop-countdown"></span>
      <button id="vault-trigger">VAULT</button>
      <div id="vault-status-badge"></div>
      <div id="vault-modal" aria-hidden="true">
        <div id="vault-backdrop"></div>
        <div class="modal-panel">
          <button id="vault-close">X</button>
          <form id="vault-form">
            <input id="vault-input" />
            <button id="vault-submit" type="submit">UNLOCK</button>
          </form>
          <p id="vault-feedback"></p>
        </div>
      </div>
    `;

    const trigger = document.getElementById('vault-trigger');
    const closeBtn = document.getElementById('vault-close');
    const submitBtn = document.getElementById('vault-submit');

    const vault = mountVault(
      {
        countdownEl: document.getElementById('drop-countdown'),
        triggerBtns: [trigger],
        statusBadge: document.getElementById('vault-status-badge'),
        modal: document.getElementById('vault-modal'),
        backdrop: document.getElementById('vault-backdrop'),
        closeBtn,
        form: document.getElementById('vault-form'),
        input: document.getElementById('vault-input'),
        feedback: document.getElementById('vault-feedback'),
      },
      createMemoryStorage()
    );

    trigger.focus();
    vault.open();

    // Tab from last focusable (#vault-submit) wraps to first focusable (#vault-close).
    submitBtn.focus();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: false, cancelable: true }));
    expect(document.activeElement).toBe(closeBtn);

    // Shift+Tab from first wraps back to last (#vault-submit).
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, cancelable: true }));
    expect(document.activeElement).toBe(submitBtn);

    // Escape closes and restores focus to opener (#vault-trigger).
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    expect(document.activeElement).toBe(trigger);

    vault.destroy();
    vi.useRealTimers();
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createCartStore, mountCartDrawer } from '../src/ui/cartDrawer.js';
import { mountCatalog } from '../src/ui/catalog.js';
import { mountVault, formatCountdown, validateVaultInput } from '../src/ui/vault.js';
import { createWishlistStore } from '../src/ui/wishlist.js';
import { mountFitVerifyModal } from '../src/ui/fitVerify.js';
import {
  mountAnnouncementBar,
  mountManifestoCarousel,
  mountNewsletterForm,
} from '../src/ui/showcase.js';
import {
  CAPSULE_PRODUCTS,
  BAG_STORAGE_KEY,
  VAULT_STORAGE_KEY,
  WISHLIST_STORAGE_KEY,
  DISPATCH_MESSAGES,
  MANIFESTO_SLIDES,
} from '../src/data/products.js';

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
  it('renders 4 products, emits selected size on ADD TO BAG, supports quick-add + and wishlist save', () => {
    document.body.innerHTML = `<div id="catalog-grid"></div>`;
    const grid = document.getElementById('catalog-grid');
    const onAdd = vi.fn();
    const onSaveToggle = vi.fn();

    mountCatalog(grid, CAPSULE_PRODUCTS, onAdd, { onSaveToggle, savedIds: ['rs04-shell'] });
    const cards = grid.querySelectorAll('.product-card');
    expect(cards).toHaveLength(4);

    const xlBtn = cards[0].querySelector('[data-size="XL"]');
    xlBtn.click();
    cards[0].querySelector('.add-bag-btn').click();
    expect(onAdd).toHaveBeenCalledWith('rs04-hoodie', 'XL');

    cards[1].querySelector('.quick-add-btn').click();
    expect(onAdd).toHaveBeenCalledWith('rs04-shell', 'L');

    const saveBtn = cards[0].querySelector('.save-item-btn');
    expect(cards[1].querySelector('.save-item-btn').getAttribute('aria-pressed')).toBe('true');
    saveBtn.click();
    expect(onSaveToggle).toHaveBeenCalledWith('rs04-hoodie');
  });
});

describe('Wishlist, Showcase Carousel, Ticker & Fit/Serial Verifier', () => {
  it('recovers from corrupted wishlist storage and toggles saved capsule IDs', () => {
    const broken = createMemoryStorage({ [WISHLIST_STORAGE_KEY]: '{bad-json' });
    expect(createWishlistStore(broken).getIds()).toEqual([]);

    const mixed = createMemoryStorage({
      [WISHLIST_STORAGE_KEY]: JSON.stringify(['unknown-id', 'rs04-hoodie', 'rs04-hoodie']),
    });
    const wishlist = createWishlistStore(mixed);
    expect(wishlist.getIds()).toEqual(['rs04-hoodie']);
    expect(wishlist.getCount()).toBe(1);

    wishlist.toggle('rs04-tee');
    expect(wishlist.has('rs04-tee')).toBe(true);
    expect(wishlist.getCount()).toBe(2);

    wishlist.toggle('rs04-hoodie');
    expect(wishlist.getIds()).toEqual(['rs04-tee']);
  });

  it('cycles announcement ticker, manifesto slides, and validates newsletter signup', () => {
    document.body.innerHTML = `
      <div id="ticker-text"></div>
      <button id="ticker-prev"></button>
      <button id="ticker-next"></button>
      <div id="slide-stage">
        <img id="slide-img" />
        <span id="slide-code"></span>
        <h3 id="slide-title"></h3>
        <p id="slide-caption"></p>
        <div id="slide-dots"></div>
        <button id="slide-prev"></button>
        <button id="slide-next"></button>
      </div>
      <form id="nl-form">
        <input id="nl-input" />
        <button type="submit">JOIN</button>
      </form>
      <p id="nl-msg"></p>
    `;

    const ticker = mountAnnouncementBar({
      textEl: document.getElementById('ticker-text'),
      prevBtn: document.getElementById('ticker-prev'),
      nextBtn: document.getElementById('ticker-next'),
      messages: DISPATCH_MESSAGES,
    });
    expect(document.getElementById('ticker-text').textContent).toBe(DISPATCH_MESSAGES[0]);
    document.getElementById('ticker-next').click();
    expect(document.getElementById('ticker-text').textContent).toBe(DISPATCH_MESSAGES[1]);
    ticker.destroy();

    const carousel = mountManifestoCarousel({
      imgEl: document.getElementById('slide-img'),
      codeEl: document.getElementById('slide-code'),
      titleEl: document.getElementById('slide-title'),
      captionEl: document.getElementById('slide-caption'),
      dotsEl: document.getElementById('slide-dots'),
      prevBtn: document.getElementById('slide-prev'),
      nextBtn: document.getElementById('slide-next'),
      slides: MANIFESTO_SLIDES,
    });
    expect(document.getElementById('slide-title').textContent).toBe(MANIFESTO_SLIDES[0].title);
    document.getElementById('slide-next').click();
    expect(document.getElementById('slide-title').textContent).toBe(MANIFESTO_SLIDES[1].title);
    carousel.destroy();

    mountNewsletterForm({
      form: document.getElementById('nl-form'),
      input: document.getElementById('nl-input'),
      feedback: document.getElementById('nl-msg'),
    });
    document.getElementById('nl-input').value = 'bad';
    document.getElementById('nl-form').dispatchEvent(new Event('submit', { cancelable: true }));
    expect(document.getElementById('nl-msg').textContent).toMatch(/VALID EMAIL/);

    document.getElementById('nl-input').value = 'collector@rawstate.io';
    document.getElementById('nl-form').dispatchEvent(new Event('submit', { cancelable: true }));
    expect(document.getElementById('nl-msg').textContent).toMatch(/SUBSCRIBED/);
  });

  it('switches Fit Matrix units and verifies RS-04 serial numbers inside Utility Modal', () => {
    document.body.innerHTML = `
      <button id="open-fit"></button>
      <button id="open-verify"></button>
      <div id="fit-verify-modal" aria-hidden="true">
        <div id="fv-backdrop"></div>
        <div class="modal-panel">
          <button id="fv-close"></button>
          <button class="fv-tab" data-fv-tab="fit"></button>
          <button class="fv-tab" data-fv-tab="verify"></button>
          <div id="fv-panel-fit">
            <button id="unit-cm"></button>
            <button id="unit-in"></button>
            <div id="fit-table-body"></div>
          </div>
          <div id="fv-panel-verify" hidden>
            <form id="serial-form">
              <input id="serial-input" />
              <button type="submit">CHECK</button>
            </form>
            <div id="serial-result"></div>
          </div>
        </div>
      </div>
    `;

    const modal = mountFitVerifyModal({
      modal: document.getElementById('fit-verify-modal'),
      backdrop: document.getElementById('fv-backdrop'),
      closeBtn: document.getElementById('fv-close'),
      fitTriggers: [document.getElementById('open-fit')],
      verifyTriggers: [document.getElementById('open-verify')],
      tabs: Array.from(document.querySelectorAll('.fv-tab')),
      fitPanel: document.getElementById('fv-panel-fit'),
      verifyPanel: document.getElementById('fv-panel-verify'),
      unitCmBtn: document.getElementById('unit-cm'),
      unitInBtn: document.getElementById('unit-in'),
      fitTableBody: document.getElementById('fit-table-body'),
      serialForm: document.getElementById('serial-form'),
      serialInput: document.getElementById('serial-input'),
      serialResult: document.getElementById('serial-result'),
    });

    document.getElementById('open-fit').click();
    expect(document.getElementById('fit-table-body').textContent).toMatch(/cm/i);
    document.getElementById('unit-in').click();
    expect(document.getElementById('fit-table-body').textContent).toMatch(/in/i);

    document.getElementById('open-verify').click();
    expect(document.getElementById('fv-panel-verify').hidden).toBe(false);
    document.getElementById('serial-input').value = 'RS04-042';
    document.getElementById('serial-form').dispatchEvent(new Event('submit', { cancelable: true }));
    expect(document.getElementById('serial-result').textContent).toMatch(/AUTHENTICATED/);

    document.getElementById('serial-input').value = 'BAD';
    document.getElementById('serial-form').dispatchEvent(new Event('submit', { cancelable: true }));
    expect(document.getElementById('serial-result').textContent).toMatch(/INVALID SERIAL/);

    modal.destroy();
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

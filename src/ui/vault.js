import { VAULT_CODE, VAULT_STORAGE_KEY } from '../data/products.js';
import { handleFocusTrapTab } from './focusTrap.js';

const DROP_CYCLE_MS = 72 * 60 * 60 * 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Resolve a deterministic global 72-hour UTC drop boundary ahead of `nowMs`
 * so all visitors share an identical load-bearing release window.
 */
export function computeSharedDropEndMs(nowMs = Date.now()) {
  const safeNow = Number.isFinite(nowMs) ? nowMs : Date.now();
  return Math.ceil((safeNow + 1) / DROP_CYCLE_MS) * DROP_CYCLE_MS;
}

function pad2(num) {
  return String(Math.max(0, Math.floor(num))).padStart(2, '0');
}

/**
 * Format remaining milliseconds as DD:HH:MM:SS.
 */
export function formatCountdown(ms) {
  const safeMs = Math.max(0, Number.isFinite(ms) ? ms : 0);
  const totalSec = Math.floor(safeMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return `${pad2(days)}:${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
}

/**
 * Accept either the demo early-access code (RAW04) or a valid email address.
 */
export function validateVaultInput(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.toUpperCase() === VAULT_CODE) return true;
  return EMAIL_PATTERN.test(trimmed);
}

function getSafeStorage(customStorage) {
  if (customStorage) return customStorage;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Mount the Drop 04 rolling countdown and optional Vault early-access modal.
 */
export function mountVault(elements, customStorage = null) {
  const {
    countdownEl,
    triggerBtns = [],
    statusBadge,
    modal,
    backdrop,
    closeBtn,
    form,
    input,
    feedback,
  } = elements;

  const storage = getSafeStorage(customStorage);
  const listeners = new Set();

  let state = {
    unlocked: false,
    dropEndsAt: computeSharedDropEndMs(Date.now()),
  };

  if (storage) {
    try {
      const saved = storage.getItem(VAULT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          state.unlocked = parsed.unlocked === true;
          if (typeof parsed.dropEndsAt === 'number' && parsed.dropEndsAt > Date.now()) {
            state.dropEndsAt = parsed.dropEndsAt;
          }
        }
      }
    } catch {
      state.unlocked = false;
    }
  }

  function persist() {
    if (!storage) return;
    try {
      storage.setItem(VAULT_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage failures.
    }
  }

  function renderStatus() {
    if (statusBadge) {
      statusBadge.textContent = state.unlocked
        ? 'ACCESS GRANTED // PRIORITY DISPATCH'
        : 'PUBLIC DROP WINDOW // LIVE';
      statusBadge.classList.toggle('is-unlocked', state.unlocked);
    }
    if (countdownEl) {
      countdownEl.textContent = formatCountdown(state.dropEndsAt - Date.now());
    }
  }

  let lastFocusedEl = null;

  function open() {
    if (!modal) return;
    lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (feedback) feedback.textContent = '';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    input?.focus?.();
  }

  function close() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    lastFocusedEl?.focus?.();
    lastFocusedEl = null;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const raw = input?.value ?? '';
    if (!validateVaultInput(raw)) {
      if (feedback) {
        feedback.textContent = `ENTER VALID EMAIL OR ACCESS CODE "${VAULT_CODE}"`;
      }
      return;
    }

    state.unlocked = true;
    persist();
    renderStatus();
    if (feedback) {
      feedback.textContent = 'VAULT 04 UNLOCKED // PRIORITY DISPATCH ACTIVE';
    }
    for (const fn of listeners) fn(true);
  }

  function handleKeydown(e) {
    if (!modal?.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      close();
      return;
    }
    handleFocusTrapTab(e, modal.querySelector('.modal-panel') || modal);
  }

  for (const btn of triggerBtns) {
    btn?.addEventListener('click', open);
  }
  closeBtn?.addEventListener('click', close);
  backdrop?.addEventListener('click', close);
  form?.addEventListener('submit', handleSubmit);
  window.addEventListener('keydown', handleKeydown);

  renderStatus();
  const timerId = window.setInterval(renderStatus, 1000);

  return {
    isUnlocked: () => state.unlocked,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    open,
    close,
    destroy: () => {
      window.clearInterval(timerId);
      window.removeEventListener('keydown', handleKeydown);
      listeners.clear();
    },
  };
}

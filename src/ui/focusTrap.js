const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Return focusable descendants inside an overlay panel.
 */
export function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR));
}

/**
 * Wrap Tab and Shift+Tab focus cleanly within an open dialog container.
 */
export function handleFocusTrapTab(event, container) {
  if (event.key !== 'Tab' || !container) return;
  const focusables = getFocusableElements(container);
  if (!focusables.length) {
    event.preventDefault();
    return;
  }

  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;

  if (event.shiftKey) {
    if (active === first || !container.contains(active)) {
      event.preventDefault();
      last.focus();
    }
    return;
  }

  if (active === last || !container.contains(active)) {
    event.preventDefault();
    first.focus();
  }
}

/**
 * Manage open/close, Escape dismissal, and Tab focus trapping for a dialog overlay.
 */
export function mountModalController({ modal, backdrop, closeBtn, focusTarget = null }) {
  let lastFocusedEl = null;

  function open(openerEl = null) {
    if (!modal) return;
    lastFocusedEl =
      openerEl instanceof HTMLElement
        ? openerEl
        : document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    (focusTarget || closeBtn)?.focus?.();
  }

  function close() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    lastFocusedEl?.focus?.();
    lastFocusedEl = null;
  }

  function onKeydown(e) {
    if (!modal?.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      close();
      return;
    }
    handleFocusTrapTab(e, modal.querySelector('.modal-panel') || modal);
  }

  closeBtn?.addEventListener('click', close);
  backdrop?.addEventListener('click', close);
  window.addEventListener('keydown', onKeydown);

  return {
    open,
    close,
    destroy: () => {
      closeBtn?.removeEventListener('click', close);
      backdrop?.removeEventListener('click', close);
      window.removeEventListener('keydown', onKeydown);
    },
  };
}

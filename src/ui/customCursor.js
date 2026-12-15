const INTERACTIVE_SELECTOR =
  'button, a, select, input, .filter-chip, .hotspot-pin, .preset-btn, .save-item-btn, .size-pill';

/**
 * Mount a 20px branded crosshair cursor with subtle magnetic pull on fine-pointer desktop devices.
 * Returns null immediately on touch/coarse screens or reduced-motion sessions.
 */
export function createCustomCursor({
  isFinePointer = typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: fine)').matches &&
    (window.innerWidth === 0 || window.innerWidth > 640),
  reducedMotion = false,
} = {}) {
  if (!isFinePointer || reducedMotion || typeof document === 'undefined') {
    return null;
  }

  const cursorEl = document.createElement('div');
  cursorEl.className = 'custom-cursor';
  cursorEl.setAttribute('aria-hidden', 'true');
  cursorEl.innerHTML = `
    <svg viewBox="0 0 20 20" width="20" height="20" fill="none">
      <path d="M10 1V6M10 14V19M1 10H6M14 10H19" stroke="currentColor" stroke-width="1.35" />
      <rect x="8.5" y="8.5" width="3" height="3" fill="#ff5a36" />
    </svg>
  `;
  document.body.appendChild(cursorEl);
  document.body.classList.add('has-custom-cursor');

  let targetX = -40;
  let targetY = -40;
  let currX = -40;
  let currY = -40;
  let activeMagnet = null;
  let rafId = 0;

  function syncTransform() {
    currX += (targetX - currX) * 0.28;
    currY += (targetY - currY) * 0.28;
    cursorEl.style.transform = `translate3d(${(currX - 10).toFixed(1)}px, ${(currY - 10).toFixed(1)}px, 0)`;
    if (Math.abs(targetX - currX) > 0.2 || Math.abs(targetY - currY) > 0.2) {
      rafId = requestAnimationFrame(syncTransform);
    } else {
      rafId = 0;
    }
  }

  function schedule() {
    if (!rafId) rafId = requestAnimationFrame(syncTransform);
  }

  function onPointerMove(e) {
    let nextX = e.clientX;
    let nextY = e.clientY;
    const hit = e.target?.closest?.(INTERACTIVE_SELECTOR) || null;
    activeMagnet = hit;
    cursorEl.classList.toggle('is-magnetic', Boolean(hit));
    cursorEl.classList.add('is-active');

    if (hit && typeof hit.getBoundingClientRect === 'function') {
      const rect = hit.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = cx - nextX;
      const dy = cy - nextY;
      nextX += Math.max(-6, Math.min(6, dx * 0.22));
      nextY += Math.max(-6, Math.min(6, dy * 0.22));
    }

    targetX = nextX;
    targetY = nextY;
    schedule();
  }

  function onPointerDown() {
    cursorEl.classList.add('is-down');
  }

  function onPointerUp() {
    cursorEl.classList.remove('is-down');
  }

  function onPointerLeave() {
    cursorEl.classList.remove('is-active', 'is-magnetic', 'is-down');
    activeMagnet = null;
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  document.addEventListener('mouseleave', onPointerLeave);

  return {
    isActiveMagnetic: () => Boolean(activeMagnet),
    destroy: () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onPointerLeave);
      document.body.classList.remove('has-custom-cursor');
      cursorEl.remove();
    },
  };
}

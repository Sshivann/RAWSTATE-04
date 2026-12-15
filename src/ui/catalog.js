import { formatPrice } from '../data/products.js';

/**
 * Render the Capsule Drop 04 product grid with size state, quick-add +, save toggle, and spec overlay.
 */
export function mountCatalog(gridEl, products, onAdd, options = {}) {
  if (!gridEl) return;
  const {
    onSaveToggle = null,
    savedIds = [],
    currency = 'USD',
    stockRemaining = null,
  } = options;

  const savedSet = new Set(savedIds);
  gridEl.replaceChildren();

  if (!products.length) {
    const empty = document.createElement('p');
    empty.className = 'catalog-empty';
    empty.textContent = 'NO SAVED PIECES YET // TAP THE BOOKMARK ICON ON ANY GARMENT TO SAVE';
    gridEl.appendChild(empty);
    return;
  }

  for (const product of products) {
    let activeSize = product.sizes.includes('L') ? 'L' : product.sizes[0];
    const isSaved = savedSet.has(product.id);

    const card = document.createElement('article');
    card.className = 'product-card ui-interactive';
    card.dataset.productId = product.id;

    const sizeButtonsHtml = product.sizes
      .map(
        (size) =>
          `<button type="button" class="size-pill${size === activeSize ? ' is-active' : ''}" data-size="${size}">${size}</button>`
      )
      .join('');

    const fit = product.fitSpecs || {};
    const total = Number.isFinite(product.totalEdition) ? product.totalEdition : 150;
    const defaultLeft = Number.isFinite(product.initialStock) ? product.initialStock : 30;
    const remaining =
      stockRemaining && Object.prototype.hasOwnProperty.call(stockRemaining, product.id)
        ? Math.max(0, stockRemaining[product.id])
        : defaultLeft;
    const isSoldOut = remaining <= 0;
    const stockBadgeText = isSoldOut ? 'SOLD OUT // 00' : `${remaining} / ${total} LEFT`;

    card.innerHTML = `
      <div class="product-media">
        <span class="product-sku">${product.sku}</span>
        <span class="product-stock${isSoldOut ? ' is-sold-out' : ''}">${stockBadgeText}</span>
        <button
          type="button"
          class="save-item-btn${isSaved ? ' is-saved' : ''}"
          aria-pressed="${String(isSaved)}"
          aria-label="Save ${product.title}"
          title="Save piece"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M6 4H18V21L12 16.5L6 21V4Z" />
          </svg>
        </button>
        <img
          src="${product.image}"
          alt="${product.title}"
          loading="lazy"
          width="600"
          height="750"
        />
        <div class="product-spec-overlay" aria-hidden="true">
          <div class="spec-overlay-kicker">${product.colorway} // CONSTRUCTION</div>
          <div class="spec-overlay-row"><span>FIT</span><strong>${fit.silhouette || 'BOXY'}</strong></div>
          <div class="spec-overlay-row"><span>DIM</span><strong>${fit.chestOrWaist || 'OVERSIZED'}</strong></div>
          <div class="spec-overlay-row"><span>LEN</span><strong>${fit.length || 'STANDARD'}</strong></div>
          <div class="spec-overlay-row"><span>HW</span><strong>${fit.hardware || 'CNC METAL'}</strong></div>
        </div>
        <button type="button" class="spec-toggle-btn" aria-label="Toggle spec blueprint for ${product.title}">
          SPEC
        </button>
        <button type="button" class="quick-add-btn" aria-label="Quick add ${product.title} to bag" title="Quick add size ${activeSize}"${isSoldOut ? ' disabled' : ''}>
          +
        </button>
      </div>
      <div class="product-body">
        <div class="product-head">
          <h3 class="product-title">${product.title}</h3>
          <span class="product-price">${formatPrice(product.price, currency)}</span>
        </div>
        <p class="product-specs">${product.specs}</p>
        <p class="product-desc">${product.description}</p>
        <div class="product-footer">
          <div class="size-matrix" role="group" aria-label="Select size for ${product.title}">
            ${sizeButtonsHtml}
          </div>
          <button type="button" class="add-bag-btn"${isSoldOut ? ' disabled' : ''}>${isSoldOut ? 'SOLD OUT' : 'ADD TO BAG'}</button>
        </div>
      </div>
    `;

    card.addEventListener('click', (e) => {
      const sizeBtn = e.target.closest('.size-pill');
      if (sizeBtn) {
        activeSize = sizeBtn.dataset.size;
        for (const pill of card.querySelectorAll('.size-pill')) {
          pill.classList.toggle('is-active', pill.dataset.size === activeSize);
        }
        const quickBtn = card.querySelector('.quick-add-btn');
        if (quickBtn) quickBtn.title = `Quick add size ${activeSize}`;
        return;
      }

      const saveBtn = e.target.closest('.save-item-btn');
      if (saveBtn) {
        const nowSaved = saveBtn.getAttribute('aria-pressed') !== 'true';
        saveBtn.setAttribute('aria-pressed', String(nowSaved));
        saveBtn.classList.toggle('is-saved', nowSaved);
        onSaveToggle?.(product.id);
        return;
      }

      const specToggle = e.target.closest('.spec-toggle-btn');
      if (specToggle) {
        card.classList.toggle('show-spec');
        return;
      }

      const quickAddBtn = e.target.closest('.quick-add-btn');
      if (quickAddBtn && !quickAddBtn.disabled && !isSoldOut && typeof onAdd === 'function') {
        onAdd(product.id, activeSize);
        return;
      }

      const addBtn = e.target.closest('.add-bag-btn');
      if (addBtn && !addBtn.disabled && !isSoldOut && typeof onAdd === 'function') {
        onAdd(product.id, activeSize);
      }
    });

    gridEl.appendChild(card);
  }
}

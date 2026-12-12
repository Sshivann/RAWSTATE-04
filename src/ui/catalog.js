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

    card.innerHTML = `
      <div class="product-media">
        <span class="product-sku">${product.sku}</span>
        <button
          type="button"
          class="save-item-btn${isSaved ? ' is-saved' : ''}"
          aria-pressed="${String(isSaved)}"
          aria-label="Save ${product.title}"
          title="Save piece"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
            <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6Z" />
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
        <button type="button" class="quick-add-btn" aria-label="Quick add ${product.title} to bag" title="Quick add size ${activeSize}">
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
          <button type="button" class="add-bag-btn">ADD TO BAG</button>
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
      if (quickAddBtn && typeof onAdd === 'function') {
        onAdd(product.id, activeSize);
        return;
      }

      const addBtn = e.target.closest('.add-bag-btn');
      if (addBtn && typeof onAdd === 'function') {
        onAdd(product.id, activeSize);
      }
    });

    gridEl.appendChild(card);
  }
}

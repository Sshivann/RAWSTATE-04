/**
 * Render the 4-piece Capsule Drop 04 product grid with per-card size state.
 */
export function mountCatalog(gridEl, products, onAdd) {
  if (!gridEl) return;
  gridEl.replaceChildren();

  for (const product of products) {
    let activeSize = product.sizes.includes('L') ? 'L' : product.sizes[0];

    const card = document.createElement('article');
    card.className = 'product-card ui-interactive';
    card.dataset.productId = product.id;

    const sizeButtonsHtml = product.sizes
      .map(
        (size) =>
          `<button type="button" class="size-pill${size === activeSize ? ' is-active' : ''}" data-size="${size}">${size}</button>`
      )
      .join('');

    card.innerHTML = `
      <div class="product-media">
        <span class="product-sku">${product.sku}</span>
        <span class="product-colorway">${product.colorway}</span>
        <img
          src="${product.image}"
          alt="${product.title}"
          loading="lazy"
          width="600"
          height="750"
        />
      </div>
      <div class="product-body">
        <div class="product-head">
          <h3 class="product-title">${product.title}</h3>
          <span class="product-price">$${product.price}</span>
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

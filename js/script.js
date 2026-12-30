/**
 * PARKH BOUTIQUE — Minimal Vanilla JavaScript
 * Handles catalog filtering, live search, bespoke swatches, Bootstrap 5.3 modals,
 * Offcanvas cart persistence (localStorage), COD checkout, and WhatsApp order links.
 */

(function () {
  'use strict';

  const WHATSAPP_PRIMARY = '923217611239';
  const CART_STORAGE_KEY = 'parkh_boutique_cart_v1';
  const SHIPPING_OUTSIDE_LAHORE = 350;

  const PLAIN_SWATCHES = [
    { name: 'Ivory Cream', bg: '#EBE4D5', ink: '#1A1A1A', line: '#9C7A38' },
    { name: 'Champagne Gold', bg: '#D8C294', ink: '#1A1A1A', line: '#6D521E' },
    { name: 'Deep Maroon', bg: '#5B1B24', ink: '#FAF9F6', line: '#E2C384' },
    { name: 'Emerald Sage', bg: '#2B4C3F', ink: '#FAF9F6', line: '#DEC07E' },
    { name: 'Dusty Rose', bg: '#C69FA1', ink: '#1A1A1A', line: '#5A3134' },
    { name: 'Obsidian Black', bg: '#232220', ink: '#FAF9F6', line: '#D4B06A' }
  ];

  // Exact Parkh Boutique Featured Collection Catalog
  const PRODUCTS = [
    {
      id: 'kiran-gotta-maxi',
      name: 'Kiran Gotta Chiffon Floor-Length Maxi',
      category: 'Festive Maxis',
      typeLabel: 'Festive Maxi · Customised',
      price: 14500,
      image: './images/kiran-gotta-maxi.jpg',
      description: 'Floor-length chiffon maxi with 4-sided Kiran gotta dupatta.',
      fabricDetails:
        'Pure crinkle chiffon floor-length kalidar maxi with full silk lining, hand-applied gold kiran gotta kinari along the hem, cuffs, and 4-sided flowing dupatta. Dry clean recommended.'
    },
    {
      id: 'red-elegance-sharara',
      name: 'Red Elegance Chiffon Sharara Dress',
      category: 'Shararas & Formals',
      typeLabel: 'Formal 3-Piece · Festive',
      price: 13800,
      image: './images/red-sharara-dress.jpg',
      description: 'Festive red chiffon shirt with flared sharara & dupatta.',
      fabricDetails:
        'Deep crimson pure chiffon shirt accented with antique gold neckline work, paired with a dramatically flared sharara and gota-edged sheer dupatta. Lined throughout. Dry clean only.'
    },
    {
      id: 'royal-red-saree',
      name: 'Royal Red & Gold Sequence Saree',
      category: 'Festive Maxis',
      typeLabel: 'Wedding Saree · Hand-Embellished',
      price: 16500,
      image: './images/royal-red-saree.jpg',
      description: 'Hand-embellished sequence work saree for weddings & parties.',
      fabricDetails:
        '6-yard draped net & chiffon saree finished with hand-sewn champagne gold sequins and scalloped zari borders, paired with a custom-stitched modest full-sleeve blouse. Dry clean only.'
    },
    {
      id: 'afghan-flare-maxi',
      name: 'Afghan Embroidered Flare Maxi',
      category: 'Festive Maxis',
      typeLabel: 'Atelier Edition · Custom-Made',
      price: 12900,
      image: null,
      artwork: 'afghan',
      description: 'Traditional Afghan silhouette with embroidered flare patch.',
      fabricDetails:
        'Generously flared Afghan-cut maxi crafted in soft breathable chiffon and organza with intricate traditional embroidered daman patch, fitted cuffs, and matching dupatta. Dry clean recommended.'
    },
    {
      id: 'printed-silk-coord',
      name: 'Printed Silk Grip Co-ord Set',
      category: 'Casual & Co-ords',
      typeLabel: '2-Piece Pret · Silk Grip',
      price: 6850,
      image: './images/silk-grip-coord.jpg',
      description: 'Premium printed silk grip 2-piece everyday luxury outfit.',
      fabricDetails:
        'Fluid, non-transparent printed silk grip tunic paired with relaxed wide-leg trousers. Soft lustre ideal for daytime dinners and effortless seasonal styling. Gentle hand wash or dry clean.'
    },
    {
      id: 'fershi-shalwar-suit',
      name: 'Traditional Fershi Shalwar Suit',
      category: 'Shararas & Formals',
      typeLabel: 'Heritage Cut · 3-Piece',
      price: 8500,
      image: null,
      artwork: 'fershi',
      description: 'Classic flared fershi shalwar paired with embroidered shirt.',
      fabricDetails:
        'Signature Lahori flared fershi shalwar paired with a finely embroidered straight kameez and delicate bordered dupatta. Available in custom colour pairings. Dry clean recommended.'
    },
    {
      id: 'mother-daughter-set',
      name: 'Mother & Daughter Twinning Festive Set',
      category: 'Shararas & Formals',
      typeLabel: 'Twinning Duo · Bespoke',
      price: 15000,
      image: './images/mother-daughter-festive.jpg',
      description: 'Matching custom-stitched outfits for mother & daughter.',
      fabricDetails:
        'Coordinated festive chiffon pishwas ensembles custom-stitched for mother and daughter with soft cotton-silk lining and gentle gold gota edging. Share child age/measurements on WhatsApp or custom note.'
    },
    {
      id: 'plain-3piece-edit',
      name: 'Premium Linen & Grip Plain 3-Piece',
      category: 'Casual & Co-ords',
      typeLabel: 'All Colours · Custom Stitch',
      price: 4950,
      image: null,
      artwork: 'plain',
      hasColorSwatches: true,
      description: 'Available in all colours with custom stitching options.',
      fabricDetails:
        'Unstitched or custom-stitched 3-piece monochrome ensemble crafted in premium breathable linen or silk grip fabric. Select from our studio shades or request any custom colour.'
    }
  ];

  // Application State
  let activeCategory = 'all';
  let searchQuery = '';
  let selectedPlainColor = PLAIN_SWATCHES[0].name;
  let activeProduct = null;
  let activeSize = 'M';
  let reopenProductAfterSizeGuide = false;
  let cart = loadCart();

  // DOM References
  const productGrid = document.getElementById('productGrid');
  const emptySearchState = document.getElementById('emptySearchState');
  const activeQueryNotice = document.getElementById('activeQueryNotice');
  const activeQueryText = document.getElementById('activeQueryText');
  const resetAllFiltersBtn = document.getElementById('resetAllFiltersBtn');
  const emptyResetBtn = document.getElementById('emptyResetBtn');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const searchInput = document.getElementById('searchInput');
  const searchForm = document.getElementById('searchForm');
  const clearSearchBtn = document.getElementById('clearSearchBtn');

  // Product Modal Elements
  const productModalEl = document.getElementById('productModal');
  const sizeGuideModalEl = document.getElementById('sizeGuideModal');
  const cartOffcanvasEl = document.getElementById('cartOffcanvas');
  const checkoutModalEl = document.getElementById('checkoutModal');

  const productModal = new bootstrap.Modal(productModalEl);
  const sizeGuideModal = new bootstrap.Modal(sizeGuideModalEl);
  const cartOffcanvas = new bootstrap.Offcanvas(cartOffcanvasEl);
  const checkoutModal = new bootstrap.Modal(checkoutModalEl);

  const modalMediaContainer = document.getElementById('modalMediaContainer');
  const modalCategory = document.getElementById('modalCategory');
  const modalTitle = document.getElementById('productModalTitle');
  const modalPrice = document.getElementById('modalPrice');
  const modalDescription = document.getElementById('modalDescription');
  const modalFabricDetails = document.getElementById('modalFabricDetails');
  const modalColorSection = document.getElementById('modalColorSection');
  const modalColorSwatches = document.getElementById('modalColorSwatches');
  const modalSelectedColorLabel = document.getElementById('modalSelectedColorLabel');
  const sizeButtons = document.querySelectorAll('#sizeSelectorGroup .size-btn');
  const customNoteWrapper = document.getElementById('customNoteWrapper');
  const customNoteInput = document.getElementById('customNoteInput');
  const modalAddToCartBtn = document.getElementById('modalAddToCartBtn');
  const modalWhatsAppBtn = document.getElementById('modalWhatsAppBtn');
  const modalCartFeedback = document.getElementById('modalCartFeedback');
  const feedbackOpenBagBtn = document.getElementById('feedbackOpenBagBtn');
  const openSizeGuideFromProductBtn = document.getElementById('openSizeGuideFromProductBtn');

  // Cart Elements
  const cartBadge = document.getElementById('cartBadge');
  const cartDrawerSubtitle = document.getElementById('cartDrawerSubtitle');
  const cartItemsList = document.getElementById('cartItemsList');
  const cartEmptyState = document.getElementById('cartEmptyState');
  const cartFooter = document.getElementById('cartFooter');
  const cartSubtotal = document.getElementById('cartSubtotal');
  const proceedToCheckoutBtn = document.getElementById('proceedToCheckoutBtn');
  const cartWhatsAppOrderBtn = document.getElementById('cartWhatsAppOrderBtn');

  // Checkout Elements
  const checkoutForm = document.getElementById('checkoutForm');
  const customerCity = document.getElementById('customerCity');
  const checkoutItemCount = document.getElementById('checkoutItemCount');
  const checkoutSubtotal = document.getElementById('checkoutSubtotal');
  const checkoutShipping = document.getElementById('checkoutShipping');
  const checkoutTotal = document.getElementById('checkoutTotal');
  const orderConfirmationView = document.getElementById('orderConfirmationView');
  const confirmHeading = document.getElementById('confirmHeading');
  const confirmMessage = document.getElementById('confirmMessage');
  const confirmMeta = document.getElementById('confirmMeta');
  const confirmWhatsAppBtn = document.getElementById('confirmWhatsAppBtn');

  // Utility Helpers
  function formatPKR(amount) {
    return 'PKR ' + Number(amount).toLocaleString('en-PK');
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getSwatchByName(name) {
    return PLAIN_SWATCHES.find((s) => s.name === name) || PLAIN_SWATCHES[0];
  }

  function buildWhatsAppUrl(message) {
    return 'https://wa.me/' + WHATSAPP_PRIMARY + '?text=' + encodeURIComponent(message);
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  // Bespoke Inline SVG Couture Illustrations (Used for Atelier Edition Cards)
  function renderAtelierArtwork(type, colorName) {
    if (type === 'afghan') {
      return `
        <div class="atelier-art atelier-art--afghan">
          <div class="atelier-art-top">
            <span>Parkh Atelier</span>
            <span>Edition 04</span>
          </div>
          <div class="atelier-svg-wrap" aria-hidden="true">
            <svg viewBox="0 0 200 240" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M24 220V82C24 44 64 24 100 10C136 24 176 44 176 82V220" stroke="#C5A059" stroke-opacity="0.45" stroke-width="1"/>
              <path d="M84 48H116L124 78L158 198C138 206 62 206 42 198L76 78L84 48Z" fill="#3A2D24" stroke="#E4C98E" stroke-width="1.35"/>
              <path d="M76 78C86 84 114 84 124 78" stroke="#E4C98E" stroke-width="1"/>
              <path d="M84 48C92 60 108 60 116 48" stroke="#E4C98E" stroke-width="1.2"/>
              <path d="M82 60L62 114M118 60L138 114" stroke="#E4C98E" stroke-width="1.2"/>
              <path d="M90 82L70 198M100 84V203M110 82L130 198" stroke="#C5A059" stroke-opacity="0.55" stroke-width="0.9" stroke-dasharray="3 3"/>
              <path d="M47 176C72 184 128 184 153 176" stroke="#E4C98E" stroke-width="1.4"/>
              <path d="M45 186C70 194 130 194 155 186" stroke="#C5A059" stroke-width="1" stroke-dasharray="2 3"/>
              <path d="M42 198L52 191L62 199L72 192L82 200L92 193L102 201L112 193L122 200L132 192L142 199L152 191L158 198" stroke="#E4C98E" stroke-width="1"/>
              <circle cx="100" cy="68" r="3" fill="#E4C98E"/>
            </svg>
          </div>
          <div class="atelier-art-bottom">
            <div class="atelier-art-caption">Embroidered Flare Patch</div>
            <div class="atelier-art-fabric">Traditional Afghan Silhouette</div>
          </div>
        </div>
      `;
    }

    if (type === 'fershi') {
      return `
        <div class="atelier-art atelier-art--fershi">
          <div class="atelier-art-top">
            <span>Parkh Heritage</span>
            <span>Edition 06</span>
          </div>
          <div class="atelier-svg-wrap" aria-hidden="true">
            <svg viewBox="0 0 200 240" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M26 220V78C26 42 64 24 100 12C136 24 174 42 174 78V220" stroke="#C5A059" stroke-opacity="0.4" stroke-width="1"/>
              <path d="M78 46H122L128 134H72L78 46Z" fill="#21463A" stroke="#E4C98E" stroke-width="1.35"/>
              <path d="M78 48L56 108M122 48L144 108" stroke="#E4C98E" stroke-width="1.2"/>
              <path d="M90 46C94 58 106 58 110 46" stroke="#E4C98E" stroke-width="1.2"/>
              <path d="M96 58H104V86H96V58Z" stroke="#E4C98E" stroke-opacity="0.75" stroke-width="0.9"/>
              <path d="M72 122H128" stroke="#E4C98E" stroke-width="1.2"/>
              <path d="M74 134L44 206H98L100 156L102 206H156L126 134" fill="#17332A" stroke="#E4C98E" stroke-width="1.3"/>
              <path d="M62 172L48 206M82 172L78 206M118 172L122 206M138 172L152 206" stroke="#C5A059" stroke-opacity="0.5" stroke-width="0.9"/>
              <path d="M44 198H98M102 198H156" stroke="#E4C98E" stroke-width="1.2" stroke-dasharray="3 2"/>
            </svg>
          </div>
          <div class="atelier-art-bottom">
            <div class="atelier-art-caption">Classic Fershi Shalwar</div>
            <div class="atelier-art-fabric">Embroidered Shirt · Custom Dye</div>
          </div>
        </div>
      `;
    }

    const swatch = getSwatchByName(colorName || selectedPlainColor);
    return `
      <div class="atelier-art atelier-art--plain" style="--swatch-bg: ${swatch.bg}; --swatch-ink: ${swatch.ink};">
        <div class="atelier-art-top">
          <span>Plain 3-Piece</span>
          <span>All Colours</span>
        </div>
        <div class="atelier-svg-wrap" aria-hidden="true">
          <svg viewBox="0 0 200 240" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="44" y="42" width="112" height="156" stroke="${swatch.line}" stroke-opacity="0.45" stroke-width="1"/>
            <path d="M68 58C88 84 112 106 140 124L138 182C108 164 84 136 62 106L68 58Z" fill="${swatch.ink}" fill-opacity="0.08" stroke="${swatch.line}" stroke-width="1.2"/>
            <path d="M132 58C110 88 84 116 60 138L62 182C92 158 118 130 138 98L132 58Z" fill="${swatch.ink}" fill-opacity="0.05" stroke="${swatch.line}" stroke-width="1"/>
            <path d="M84 58C92 70 108 70 116 58" stroke="${swatch.line}" stroke-width="1.2"/>
            <line x1="60" y1="168" x2="140" y2="168" stroke="${swatch.line}" stroke-opacity="0.55" stroke-width="1" stroke-dasharray="3 3"/>
            <circle cx="100" cy="116" r="18" stroke="${swatch.line}" stroke-opacity="0.55" stroke-width="1"/>
            <circle cx="100" cy="116" r="4" fill="${swatch.line}"/>
          </svg>
        </div>
        <div class="atelier-art-bottom">
          <div class="atelier-art-caption">${escapeHTML(swatch.name)}</div>
          <div class="atelier-art-fabric">Linen &amp; Silk Grip · Custom Stitch</div>
        </div>
      </div>
    `;
  }

  function renderProductVisual(product, colorOverride) {
    if (product.image) {
      return `<img src="${product.image}" alt="${escapeHTML(product.name)}" loading="lazy" referrerpolicy="no-referrer" />`;
    }
    return renderAtelierArtwork(product.artwork, colorOverride || selectedPlainColor);
  }

  // Render Featured Collection Grid
  function renderProducts() {
    const query = searchQuery.trim().toLowerCase();

    const filtered = PRODUCTS.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.typeLabel.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });

    if (activeCategory !== 'all' || query) {
      activeQueryNotice.classList.remove('d-none');
      const parts = [];
      if (activeCategory !== 'all') parts.push('Category: ' + activeCategory);
      if (query) parts.push('Search: "' + searchQuery.trim() + '"');
      activeQueryText.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? 'article' : 'articles'} · ${parts.join(' · ')}`;
    } else {
      activeQueryNotice.classList.add('d-none');
    }

    if (filtered.length === 0) {
      productGrid.innerHTML = '';
      emptySearchState.classList.remove('d-none');
      return;
    }

    emptySearchState.classList.add('d-none');

    productGrid.innerHTML = filtered
      .map((product) => {
        const swatchRow = product.hasColorSwatches
          ? `
            <div class="card-swatches" data-swatch-row="${product.id}" aria-label="Choose shade preview">
              ${PLAIN_SWATCHES.map(
                (sw) => `
                  <button
                    type="button"
                    class="swatch-dot ${sw.name === selectedPlainColor ? 'active' : ''}"
                    style="--dot-color: ${sw.bg};"
                    title="${escapeHTML(sw.name)}"
                    aria-label="${escapeHTML(sw.name)}"
                    data-card-swatch="${escapeHTML(sw.name)}"
                  ></button>
                `
              ).join('')}
            </div>
          `
          : '';

        return `
          <div class="col">
            <article class="product-card" tabindex="0" role="button" aria-label="View details for ${escapeHTML(product.name)}" data-product-id="${product.id}">
              <div class="product-media" data-media-id="${product.id}">
                ${renderProductVisual(product)}
                <div class="product-hover-bar">View Details &amp; Order</div>
              </div>
              <div class="product-body">
                <p class="product-kicker mb-1">${escapeHTML(product.typeLabel)}</p>
                <h3 class="product-title">${escapeHTML(product.name)}</h3>
                <p class="product-summary">${escapeHTML(product.description)}</p>
                ${swatchRow}
                <div class="product-price-row">
                  <span class="product-price">${formatPKR(product.price)}</span>
                  <span class="product-quick-link">Select Size <i class="bi bi-arrow-right ms-1"></i></span>
                </div>
              </div>
            </article>
          </div>
        `;
      })
      .join('');
  }

  // Update Active Filter Button UI
  function setCategoryFilter(category, shouldScroll) {
    activeCategory = category;
    filterButtons.forEach((btn) => {
      const isMatch = btn.dataset.filter === category;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });
    renderProducts();

    if (shouldScroll) {
      const target = document.getElementById('collection');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function applyQuickSearch(term) {
    searchQuery = term;
    activeCategory = 'all';
    if (searchInput) {
      searchInput.value = term;
    }
    filterButtons.forEach((btn) => {
      const isAll = btn.dataset.filter === 'all';
      btn.classList.toggle('active', isAll);
      btn.setAttribute('aria-selected', String(isAll));
    });
    renderProducts();
    const target = document.getElementById('collection');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // Update WhatsApp Link inside Product Modal
  function refreshModalWhatsAppLink() {
    if (!activeProduct) return;
    const note = customNoteInput.value.trim();
    const colorLine = activeProduct.hasColorSwatches ? `\nShade: ${selectedPlainColor}` : '';
    const noteLine = note ? `\nCustom Note: ${note}` : '';
    const msg =
      `Assalam-o-Alaikum Parkh Boutique!\n\n` +
      `I would like to order:\n` +
      `Outfit: ${activeProduct.name}\n` +
      `Size: ${activeSize}${colorLine}${noteLine}\n` +
      `Price: ${formatPKR(activeProduct.price)}\n\n` +
      `Please confirm availability and delivery timeline.`;
    modalWhatsAppBtn.href = buildWhatsAppUrl(msg);
  }

  // Render Colour Swatches Inside Modal (for Plain 3-Piece)
  function renderModalColorSwatches() {
    if (!activeProduct || !activeProduct.hasColorSwatches) {
      modalColorSection.classList.add('d-none');
      return;
    }
    modalColorSection.classList.remove('d-none');
    modalSelectedColorLabel.textContent = selectedPlainColor;

    modalColorSwatches.innerHTML = PLAIN_SWATCHES.map(
      (sw) => `
        <button
          type="button"
          class="swatch-btn-modal ${sw.name === selectedPlainColor ? 'active' : ''}"
          data-modal-color="${escapeHTML(sw.name)}"
        >
          <span class="swatch-chip-mini" style="background-color: ${sw.bg};"></span>
          <span>${escapeHTML(sw.name)}</span>
        </button>
      `
    ).join('');
  }

  // Open Product Detail Modal
  function openProductModal(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    activeProduct = product;
    activeSize = 'M';
    customNoteInput.value = '';
    customNoteWrapper.classList.add('d-none');
    modalCartFeedback.classList.add('d-none');

    // Reset size buttons
    sizeButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.size === 'M');
    });

    // Reset accordion items cleanly
    const openAccordions = productModalEl.querySelectorAll('.accordion-collapse.show');
    openAccordions.forEach((el) => {
      const instance = bootstrap.Collapse.getInstance(el);
      if (instance) instance.hide();
      else el.classList.remove('show');
    });

    modalCategory.textContent = product.typeLabel;
    modalTitle.textContent = product.name;
    modalPrice.textContent = formatPKR(product.price);
    modalDescription.textContent = product.description;
    modalFabricDetails.textContent = product.fabricDetails;
    modalMediaContainer.innerHTML = renderProductVisual(product, selectedPlainColor);

    renderModalColorSwatches();
    refreshModalWhatsAppLink();
    productModal.show();
  }

  // Cart Calculations & Rendering
  function getCartTotals() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    return { count, subtotal };
  }

  function renderCart() {
    const { count, subtotal } = getCartTotals();

    cartBadge.textContent = String(count);
    cartDrawerSubtitle.textContent = count === 1 ? '1 item' : `${count} items`;
    cartSubtotal.textContent = formatPKR(subtotal);

    if (cart.length === 0) {
      cartItemsList.innerHTML = '';
      cartItemsList.classList.add('d-none');
      cartEmptyState.classList.remove('d-none');
      cartFooter.classList.add('d-none');
      return;
    }

    cartItemsList.classList.remove('d-none');
    cartEmptyState.classList.add('d-none');
    cartFooter.classList.remove('d-none');

    cartItemsList.innerHTML = cart
      .map((item, idx) => {
        const product = PRODUCTS.find((p) => p.id === item.id);
        const thumbHtml = product
          ? renderProductVisual(product, item.color || undefined)
          : '';
        const metaParts = ['Size: ' + item.size];
        if (item.color) metaParts.push(item.color);
        if (item.note) metaParts.push(item.note);

        return `
          <div class="cart-item">
            <div class="cart-item-thumb">${thumbHtml}</div>
            <div class="flex-grow-1 min-w-0">
              <h3 class="cart-item-title mb-1">${escapeHTML(item.name)}</h3>
              <p class="cart-item-meta mb-2">${escapeHTML(metaParts.join(' · '))}</p>
              <div class="d-flex justify-content-between align-items-center mb-2">
                <div class="qty-stepper">
                  <button type="button" class="qty-btn" data-qty-action="dec" data-cart-index="${idx}" aria-label="Decrease quantity">&minus;</button>
                  <span class="qty-val">${item.qty}</span>
                  <button type="button" class="qty-btn" data-qty-action="inc" data-cart-index="${idx}" aria-label="Increase quantity">+</button>
                </div>
                <span class="small fw-semibold tabular-nums">${formatPKR(item.price * item.qty)}</span>
              </div>
              <button type="button" class="btn-remove-item" data-remove-index="${idx}">Remove</button>
            </div>
          </div>
        `;
      })
      .join('');

    // Build full bag WhatsApp link
    const lines = cart.map(
      (item, i) =>
        `${i + 1}. ${item.name} (${item.size}${item.color ? ', ' + item.color : ''}) x${item.qty} — ${formatPKR(item.price * item.qty)}${item.note ? ' [Note: ' + item.note + ']' : ''}`
    );
    const bagMsg =
      `Assalam-o-Alaikum Parkh Boutique!\n\nI would like to place an order from my bag:\n` +
      lines.join('\n') +
      `\n\nSubtotal: ${formatPKR(subtotal)}\n(Free delivery in Lahore / Worldwide shipping quote if outside Pakistan)`;
    cartWhatsAppOrderBtn.href = buildWhatsAppUrl(bagMsg);
  }

  function addActiveProductToCart() {
    if (!activeProduct) return;
    const note = customNoteInput.value.trim();
    const color = activeProduct.hasColorSwatches ? selectedPlainColor : '';

    const existing = cart.find(
      (item) =>
        item.id === activeProduct.id &&
        item.size === activeSize &&
        (item.color || '') === color &&
        (item.note || '') === note
    );

    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        id: activeProduct.id,
        name: activeProduct.name,
        price: activeProduct.price,
        size: activeSize,
        color,
        note,
        qty: 1
      });
    }

    saveCart();
    renderCart();
    modalCartFeedback.classList.remove('d-none');
  }

  // Checkout Shipping Calculation
  function refreshCheckoutTotals() {
    const { count, subtotal } = getCartTotals();
    const city = customerCity.value;

    checkoutItemCount.textContent = String(count);
    checkoutSubtotal.textContent = formatPKR(subtotal);

    if (city.startsWith('Lahore')) {
      checkoutShipping.textContent = 'Free (Lahore)';
      checkoutTotal.textContent = formatPKR(subtotal);
    } else if (city === 'International') {
      checkoutShipping.textContent = 'Quoted via WhatsApp';
      checkoutTotal.textContent = formatPKR(subtotal) + ' + Int. Courier';
    } else {
      checkoutShipping.textContent = formatPKR(SHIPPING_OUTSIDE_LAHORE);
      checkoutTotal.textContent = formatPKR(subtotal + SHIPPING_OUTSIDE_LAHORE);
    }
  }

  // Event Bindings
  productGrid.addEventListener('click', (e) => {
    const swatchBtn = e.target.closest('[data-card-swatch]');
    if (swatchBtn) {
      e.stopPropagation();
      selectedPlainColor = swatchBtn.dataset.cardSwatch;
      const cardMedia = productGrid.querySelector('[data-media-id="plain-3piece-edit"]');
      if (cardMedia) {
        const plainProduct = PRODUCTS.find((p) => p.id === 'plain-3piece-edit');
        cardMedia.innerHTML =
          renderProductVisual(plainProduct, selectedPlainColor) +
          '<div class="product-hover-bar">View Details &amp; Order</div>';
      }
      productGrid.querySelectorAll('[data-card-swatch]').forEach((b) => {
        b.classList.toggle('active', b.dataset.cardSwatch === selectedPlainColor);
      });
      return;
    }

    const card = e.target.closest('[data-product-id]');
    if (card) {
      openProductModal(card.dataset.productId);
    }
  });

  productGrid.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const card = e.target.closest('[data-product-id]');
      if (card && !e.target.closest('[data-card-swatch]')) {
        e.preventDefault();
        openProductModal(card.dataset.productId);
      }
    }
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      setCategoryFilter(btn.dataset.filter, false);
    });
  });

  // Navbar, Footer & Category Grid Links
  document.querySelectorAll('[data-nav-filter]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      setCategoryFilter(link.dataset.navFilter, true);

      const navCollapse = document.getElementById('parkhNavbar');
      if (navCollapse && navCollapse.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
      }
    });
  });

  document.querySelectorAll('[data-category-trigger]').forEach((btn) => {
    btn.addEventListener('click', () => {
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      setCategoryFilter(btn.dataset.categoryTrigger, true);
    });
  });

  document.querySelectorAll('[data-nav-search], [data-search-trigger]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const term = el.dataset.navSearch || el.dataset.searchTrigger;
      applyQuickSearch(term);

      const navCollapse = document.getElementById('parkhNavbar');
      if (navCollapse && navCollapse.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
      }
    });
  });

  // Live Search Input
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value;
      renderProducts();
    });
  }

  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      searchQuery = searchInput.value;
      renderProducts();
      document.getElementById('collection').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function resetAllFilters() {
    searchQuery = '';
    if (searchInput) searchInput.value = '';
    setCategoryFilter('all', false);
  }

  if (clearSearchBtn) clearSearchBtn.addEventListener('click', resetAllFilters);
  if (resetAllFiltersBtn) resetAllFiltersBtn.addEventListener('click', resetAllFilters);
  if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAllFilters);

  // Size Selector inside Product Modal
  sizeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSize = btn.dataset.size;
      sizeButtons.forEach((b) => b.classList.toggle('active', b === btn));
      const isCustom = activeSize === 'Custom Size / Colour';
      customNoteWrapper.classList.toggle('d-none', !isCustom);
      if (isCustom) customNoteInput.focus();
      refreshModalWhatsAppLink();
    });
  });

  customNoteInput.addEventListener('input', refreshModalWhatsAppLink);

  // Color Selector inside Product Modal
  modalColorSwatches.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-modal-color]');
    if (!btn || !activeProduct) return;
    selectedPlainColor = btn.dataset.modalColor;
    modalMediaContainer.innerHTML = renderProductVisual(activeProduct, selectedPlainColor);
    renderModalColorSwatches();
    refreshModalWhatsAppLink();
    renderProducts();
  });

  // Add to Cart from Modal
  modalAddToCartBtn.addEventListener('click', addActiveProductToCart);

  feedbackOpenBagBtn.addEventListener('click', () => {
    productModal.hide();
    setTimeout(() => cartOffcanvas.show(), 220);
  });

  // Seamless Product Modal -> Size Guide Modal -> Return to Product Modal
  openSizeGuideFromProductBtn.addEventListener('click', () => {
    reopenProductAfterSizeGuide = true;
    productModal.hide();
    setTimeout(() => sizeGuideModal.show(), 200);
  });

  sizeGuideModalEl.addEventListener('hidden.bs.modal', () => {
    if (reopenProductAfterSizeGuide && activeProduct) {
      reopenProductAfterSizeGuide = false;
      productModal.show();
    }
  });

  // Cart Item Actions (Quantity +/- & Remove)
  cartItemsList.addEventListener('click', (e) => {
    const qtyBtn = e.target.closest('[data-qty-action]');
    if (qtyBtn) {
      const idx = Number(qtyBtn.dataset.cartIndex);
      if (!cart[idx]) return;
      if (qtyBtn.dataset.qtyAction === 'inc') {
        cart[idx].qty += 1;
      } else {
        cart[idx].qty -= 1;
        if (cart[idx].qty <= 0) cart.splice(idx, 1);
      }
      saveCart();
      renderCart();
      return;
    }

    const removeBtn = e.target.closest('[data-remove-index]');
    if (removeBtn) {
      const idx = Number(removeBtn.dataset.removeIndex);
      cart.splice(idx, 1);
      saveCart();
      renderCart();
    }
  });

  // Open COD Checkout Modal from Offcanvas Cart
  proceedToCheckoutBtn.addEventListener('click', () => {
    if (cart.length === 0) return;
    checkoutForm.classList.remove('d-none', 'was-validated');
    orderConfirmationView.classList.add('d-none');
    refreshCheckoutTotals();
    cartOffcanvas.hide();
    setTimeout(() => checkoutModal.show(), 220);
  });

  customerCity.addEventListener('change', refreshCheckoutTotals);

  // Submit COD Checkout Order
  checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!checkoutForm.checkValidity()) {
      checkoutForm.classList.add('was-validated');
      return;
    }

    const name = document.getElementById('customerName').value.trim();
    const phone = document.getElementById('customerPhone').value.trim();
    const city = customerCity.value;
    const address = document.getElementById('customerAddress').value.trim();
    const notes = document.getElementById('orderNotes').value.trim();
    const { subtotal } = getCartTotals();

    const isLahore = city.startsWith('Lahore');
    const isInternational = city === 'International';
    const shipping = isLahore ? 0 : isInternational ? null : SHIPPING_OUTSIDE_LAHORE;
    const payableText = isInternational
      ? `${formatPKR(subtotal)} + International Shipping`
      : formatPKR(subtotal + (shipping || 0));

    const orderRef = 'PB-' + Math.floor(100000 + Math.random() * 900000);
    const itemsSummary = cart
      .map(
        (item, i) =>
          `${i + 1}. ${item.name} (${item.size}${item.color ? ', ' + item.color : ''}) x${item.qty} — ${formatPKR(item.price * item.qty)}`
      )
      .join('\n');

    const waReceipt =
      `New COD Order: #${orderRef}\n` +
      `Name: ${name}\n` +
      `Mobile: ${phone}\n` +
      `City: ${city}\n` +
      `Address: ${address}\n` +
      (notes ? `Notes: ${notes}\n` : '') +
      `\nItems:\n${itemsSummary}\n\n` +
      `Total: ${payableText}\nPayment: Cash on Delivery (COD)`;

    confirmHeading.textContent = `Order #${orderRef} Confirmed!`;
    confirmMessage.textContent = `Thank you, ${name}. Your Cash on Delivery order totaling ${payableText} has been received by Parkh Boutique Lahore.`;
    confirmMeta.textContent = isLahore
      ? 'Free Delivery in Lahore has been applied. Our team will confirm dispatch shortly on ' + phone + '.'
      : isInternational
      ? 'Our studio team will reach out on ' + phone + ' with your worldwide courier quote.'
      : 'Courier dispatch will be confirmed via call/WhatsApp on ' + phone + ' (' + city + ').';
    confirmWhatsAppBtn.href = buildWhatsAppUrl(waReceipt);

    // Show confirmation & reset bag
    checkoutForm.classList.add('d-none');
    orderConfirmationView.classList.remove('d-none');
    checkoutForm.reset();
    cart = [];
    saveCart();
    renderCart();
  });

  // Initial Render
  renderProducts();
  renderCart();
})();

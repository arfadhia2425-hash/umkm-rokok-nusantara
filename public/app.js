(function () {
  const FALLBACK_PRODUCTS = [
    {
      id: 1,
      name: 'Lestari Kretek Klasik',
      category: 'SKT',
      description: 'Sigaret Kretek Tangan racikan tradisional dengan tembakau Temanggung pilihan dan cengkeh Manado.',
      tar_mg: '34.0',
      nicotine_mg: '2.1',
      isi_batang: 12,
      price_idr: 18000,
      stock: 120,
      image_badge: 'SKT • 12 Batang',
    },
    {
      id: 2,
      name: 'Lestari Rempah Wangi',
      category: 'SKT',
      description: 'Kretek tangan dengan sentuhan saus rempah kapulaga, kayu manis, dan madu hutan.',
      tar_mg: '30.5',
      nicotine_mg: '1.8',
      isi_batang: 12,
      price_idr: 20000,
      stock: 85,
      image_badge: 'SKT • 12 Batang',
    },
    {
      id: 3,
      name: 'Lestari Filter Emas',
      category: 'SKM',
      description: 'Sigaret Kretek Mesin berfilter dengan keseimbangan rasa gurih tembakau Srintil dan cengkeh.',
      tar_mg: '28.0',
      nicotine_mg: '1.7',
      isi_batang: 16,
      price_idr: 25000,
      stock: 95,
      image_badge: 'SKM • 16 Batang',
    },
    {
      id: 4,
      name: 'Lestari Mild Nusantara',
      category: 'SKM',
      description: 'Varian filter lebih ringan untuk penikmat kretek modern yang mengutamakan cita rasa lokal.',
      tar_mg: '14.5',
      nicotine_mg: '1.0',
      isi_batang: 16,
      price_idr: 26000,
      stock: 110,
      image_badge: 'SKM • 16 Batang',
    },
    {
      id: 5,
      name: 'Tembakau Linting Kudus (50g)',
      category: 'Tembakau Linting',
      description: 'Tembakau rajangan halus siap linting kemasan pouch 50 gram, lengkap dengan kertas papir.',
      tar_mg: '0.0',
      nicotine_mg: '0.0',
      isi_batang: 50,
      price_idr: 32000,
      stock: 60,
      image_badge: 'Pouch • 50 Gram',
    },
    {
      id: 6,
      name: 'Tembakau Linting Aroma Kopi (50g)',
      category: 'Tembakau Linting',
      description: 'Perpaduan daun tembakau Jawa kering alami dengan sangrai kopi robusta Nusantara.',
      tar_mg: '0.0',
      nicotine_mg: '0.0',
      isi_batang: 50,
      price_idr: 35000,
      stock: 45,
      image_badge: 'Pouch • 50 Gram',
    },
  ];

  let allProducts = [];
  let activeCategory = 'Semua';

  const productGrid = document.getElementById('product-grid');
  const productSelect = document.getElementById('product_id');
  const qtyInput = document.getElementById('quantity');
  const orderTotalEl = document.getElementById('order-total');
  const orderForm = document.getElementById('order-form');
  const orderFeedback = document.getElementById('order-feedback');
  const recentOrdersList = document.getElementById('recent-orders-list');
  const dbStatusPill = document.getElementById('db-status-pill');
  const ageGate = document.getElementById('age-gate');
  const confirmAgeBtn = document.getElementById('confirm-age-btn');
  const refreshOrdersBtn = document.getElementById('refresh-orders-btn');

  function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
  }

  // Modal Verifikasi Usia 21+
  if (sessionStorage.getItem('lk_age_verified') === '1') {
    ageGate.classList.add('is-hidden');
  }

  confirmAgeBtn.addEventListener('click', () => {
    sessionStorage.setItem('lk_age_verified', '1');
    ageGate.classList.add('is-hidden');
  });

  function updateStatusPill(mode) {
    dbStatusPill.classList.remove('status-pill--checking', 'status-pill--connected', 'status-pill--demo');
    if (mode === 'neon') {
      dbStatusPill.classList.add('status-pill--connected');
      dbStatusPill.textContent = 'Neon DB Terhubung';
    } else if (mode === 'demo') {
      dbStatusPill.classList.add('status-pill--demo');
      dbStatusPill.textContent = 'Mode Demo (Set .env)';
    } else {
      dbStatusPill.classList.add('status-pill--demo');
      dbStatusPill.textContent = 'Preview Statis';
    }
  }

  function renderProducts() {
    const filtered =
      activeCategory === 'Semua'
        ? allProducts
        : allProducts.filter((item) => item.category === activeCategory);

    if (filtered.length === 0) {
      productGrid.innerHTML = '<p class="muted-text">Tidak ada produk pada kategori ini.</p>';
      return;
    }

    productGrid.innerHTML = filtered
      .map((product) => {
        const isAvailable = Number(product.stock) > 0;
        const tarNicotineInfo =
          Number(product.tar_mg) > 0
            ? `<span class="spec-chip">Tar ${escapeHtml(product.tar_mg)} mg</span>
               <span class="spec-chip">Nikotin ${escapeHtml(product.nicotine_mg)} mg</span>`
            : '<span class="spec-chip">Racikan Alami</span>';

        return `
          <article class="product-card">
            <div>
              <div class="product-card__top">
                <span class="product-card__cat">${escapeHtml(product.image_badge || product.category)}</span>
                <span class="product-card__stock ${isAvailable ? '' : 'product-card__stock--empty'}">
                  ${isAvailable ? `Stok: ${escapeHtml(product.stock)}` : 'Stok Habis'}
                </span>
              </div>
              <h3>${escapeHtml(product.name)}</h3>
              <p class="product-card__desc">${escapeHtml(product.description)}</p>
              <div class="product-card__specs">
                <span class="spec-chip">${escapeHtml(product.category)}</span>
                ${tarNicotineInfo}
              </div>
            </div>

            <div class="product-card__bottom">
              <div class="product-card__price">
                ${formatRupiah(product.price_idr)}
                <small>per kemasan</small>
              </div>
              <button
                type="button"
                class="btn btn--primary btn--small select-product-btn"
                data-product-id="${escapeHtml(product.id)}"
                ${isAvailable ? '' : 'disabled'}
              >
                Pesan
              </button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderProductOptions() {
    const currentValue = productSelect.value;
    const options = allProducts
      .map(
        (p) =>
          `<option value="${escapeHtml(p.id)}" ${Number(p.stock) <= 0 ? 'disabled' : ''}>
            ${escapeHtml(p.name)} — ${formatRupiah(p.price_idr)} (Stok: ${escapeHtml(p.stock)})
          </option>`
      )
      .join('');

    productSelect.innerHTML = `<option value="">-- Pilih Produk --</option>${options}`;
    if (currentValue) {
      productSelect.value = currentValue;
    }
    updateEstimatedTotal();
  }

  function updateEstimatedTotal() {
    const selectedId = Number(productSelect.value);
    const qty = Math.max(1, Number(qtyInput.value) || 1);
    const product = allProducts.find((p) => Number(p.id) === selectedId);
    const total = product ? Number(product.price_idr) * qty : 0;
    orderTotalEl.textContent = formatRupiah(total);
  }

  function renderOrders(orders) {
    if (!orders || orders.length === 0) {
      recentOrdersList.innerHTML = '<p class="muted-text">Belum ada pesanan yang tercatat.</p>';
      return;
    }

    recentOrdersList.innerHTML = orders
      .map(
        (order) => `
          <div class="order-item-card">
            <div class="order-item-card__head">
              <span class="order-item-card__code">${escapeHtml(order.order_code)}</span>
              <span class="order-item-card__status">${escapeHtml(order.status)}</span>
            </div>
            <p><strong>${escapeHtml(order.customer_name)}</strong></p>
            <p>${escapeHtml(order.product_name)} &times; ${escapeHtml(order.quantity)} &bull; ${formatRupiah(order.total_idr)}</p>
          </div>
        `
      )
      .join('');
  }

  async function loadHealthAndData() {
    if (window.location.protocol === 'file:') {
      allProducts = FALLBACK_PRODUCTS;
      updateStatusPill('static');
      renderProducts();
      renderProductOptions();
      recentOrdersList.innerHTML =
        '<p class="muted-text">Jalankan <code>npm start</code> untuk memuat transaksi langsung dari Neon PostgreSQL.</p>';
      return;
    }

    try {
      const [healthRes, productsRes] = await Promise.all([
        fetch('/api/health'),
        fetch('/api/products'),
      ]);

      const health = await healthRes.json();
      const prodData = await productsRes.json();

      updateStatusPill(health.mode);
      allProducts = prodData.products || FALLBACK_PRODUCTS;
      renderProducts();
      renderProductOptions();
      await loadOrders();
    } catch (_err) {
      allProducts = FALLBACK_PRODUCTS;
      updateStatusPill('static');
      renderProducts();
      renderProductOptions();
    }
  }

  async function loadOrders() {
    if (window.location.protocol === 'file:') return;
    try {
      const res = await fetch('/api/orders');
      const data = await res.json();
      renderOrders(data.orders || []);
    } catch (_err) {
      recentOrdersList.innerHTML = '<p class="muted-text">Gagal memuat pesanan.</p>';
    }
  }

  // Event Filter Kategori
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeCategory = btn.dataset.category || 'Semua';
      renderProducts();
    });
  });

  // Event Tombol "Pesan" di Kartu Produk
  productGrid.addEventListener('click', (event) => {
    const button = event.target.closest('.select-product-btn');
    if (!button) return;

    productSelect.value = button.dataset.productId;
    updateEstimatedTotal();
    document.getElementById('pesan').scrollIntoView({ behavior: 'smooth' });
  });

  productSelect.addEventListener('change', updateEstimatedTotal);
  qtyInput.addEventListener('input', updateEstimatedTotal);
  refreshOrdersBtn.addEventListener('click', loadOrders);

  // Submit Form Pemesanan
  orderForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    orderFeedback.textContent = '';
    orderFeedback.className = 'form-feedback';

    if (window.location.protocol === 'file:') {
      orderFeedback.textContent = 'Jalankan server Node.js (npm start) agar pesanan tersimpan ke Neon.';
      orderFeedback.classList.add('form-feedback--error');
      return;
    }

    const payload = {
      customer_name: document.getElementById('customer_name').value.trim(),
      whatsapp: document.getElementById('whatsapp').value.trim(),
      product_id: productSelect.value,
      quantity: qtyInput.value,
      address: document.getElementById('address').value.trim(),
      notes: document.getElementById('notes').value.trim(),
    };

    const submitBtn = document.getElementById('submit-order-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Mengirim...';

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Terjadi kesalahan saat memproses pesanan.');
      }

      orderFeedback.textContent = `${data.message} Kode: ${data.order.order_code}`;
      orderFeedback.classList.add('form-feedback--success');
      orderForm.reset();
      qtyInput.value = 1;
      await loadHealthAndData();
    } catch (err) {
      orderFeedback.textContent = err.message;
      orderFeedback.classList.add('form-feedback--error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Kirim Pesanan';
    }
  });

  loadHealthAndData();
})();

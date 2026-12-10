require('dotenv').config();
const path = require('path');
const express = require('express');
const { Pool } = require('@neondatabase/serverless');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const DATABASE_URL = (process.env.DATABASE_URL || '').trim();

const pool = DATABASE_URL ? new Pool({ connectionString: DATABASE_URL }) : null;

// Data demo sementara apabila DATABASE_URL Neon belum dikonfigurasi
const demoProducts = [
  {
    id: 1,
    slug: 'toko-rokok-kretek-klasik-12',
    name: 'Toko Rokok Kretek Klasik',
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
    slug: 'toko-rokok-rempah-wangi-12',
    name: 'Toko Rokok Rempah Wangi',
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
    slug: 'toko-rokok-filter-emas-16',
    name: 'Toko Rokok Filter Emas',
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
    slug: 'toko-rokok-mild-nusantara-16',
    name: 'Toko Rokok Mild Nusantara',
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
    slug: 'tembakau-linting-kudus-50g',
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
    slug: 'tembakau-linting-kopi-50g',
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

const demoOrders = [];

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

async function handleHealthCheck(_req, res) {
  if (!pool) {
    return res.status(200).json({
      ok: true,
      mode: 'demo',
      message: 'DATABASE_URL Neon belum diatur. Menjalankan mode demo.',
    });
  }

  try {
    await pool.query('SELECT 1');
    return res.status(200).json({
      ok: true,
      mode: 'neon',
      message: 'Terhubung ke Neon PostgreSQL.',
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      mode: 'error',
      message: `Koneksi Neon gagal: ${err.message}`,
    });
  }
}

// Dukung /health dan /api/health
app.get('/health', handleHealthCheck);
app.get('/api/health', handleHealthCheck);

app.get('/api/products', async (req, res) => {
  const category = req.query.category;

  if (!pool) {
    const filtered =
      category && category !== 'Semua'
        ? demoProducts.filter((item) => item.category === category)
        : demoProducts;
    return res.json({ mode: 'demo', products: filtered });
  }

  try {
    const hasFilter = category && category !== 'Semua';
    const queryText = hasFilter
      ? 'SELECT * FROM products WHERE is_active = TRUE AND category = $1 ORDER BY id ASC'
      : 'SELECT * FROM products WHERE is_active = TRUE ORDER BY id ASC';
    const params = hasFilter ? [category] : [];
    const { rows } = await pool.query(queryText, params);
    return res.json({ mode: 'neon', products: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal memuat produk dari Neon.', detail: err.message });
  }
});

app.get('/api/orders', async (_req, res) => {
  if (!pool) {
    return res.json({ mode: 'demo', orders: demoOrders.slice(0, 8) });
  }

  try {
    const { rows } = await pool.query(
      `SELECT o.id, o.order_code, o.customer_name, o.total_idr, o.status, o.created_at,
              p.name AS product_name, oi.quantity
       FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
       JOIN products p ON p.id = oi.product_id
       ORDER BY o.created_at DESC
       LIMIT 8`
    );
    return res.json({ mode: 'neon', orders: rows });
  } catch (err) {
    return res.status(500).json({ error: 'Gagal memuat daftar pesanan.', detail: err.message });
  }
});

app.post('/api/orders', async (req, res) => {
  const { customer_name, whatsapp, address, notes, product_id, quantity } = req.body || {};

  const parsedProductId = Number(product_id);
  const parsedQty = Number(quantity);

  if (
    !customer_name ||
    !whatsapp ||
    !address ||
    !Number.isInteger(parsedProductId) ||
    !Number.isInteger(parsedQty) ||
    parsedQty < 1
  ) {
    return res.status(400).json({
      error: 'Mohon lengkapi nama, WhatsApp, alamat, produk, dan jumlah yang valid.',
    });
  }

  const orderCode = `TR-${Date.now().toString().slice(-6)}`;

  if (!pool) {
    const product = demoProducts.find((p) => p.id === parsedProductId);
    if (!product) {
      return res.status(404).json({ error: 'Produk tidak ditemukan.' });
    }
    if (product.stock < parsedQty) {
      return res.status(400).json({ error: `Stok tidak mencukupi. Tersisa ${product.stock}.` });
    }

    product.stock -= parsedQty;
    const totalIdr = product.price_idr * parsedQty;
    const newOrder = {
      id: demoOrders.length + 1,
      order_code: orderCode,
      customer_name: String(customer_name).trim(),
      product_name: product.name,
      quantity: parsedQty,
      total_idr: totalIdr,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    demoOrders.unshift(newOrder);

    return res.status(201).json({
      mode: 'demo',
      message: 'Pesanan dicatat pada mode demo (isi DATABASE_URL untuk menyimpan permanen ke Neon).',
      order: newOrder,
    });
  }

  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');

    const productResult = await client.query(
      'SELECT id, name, price_idr, stock FROM products WHERE id = $1 AND is_active = TRUE FOR UPDATE',
      [parsedProductId]
    );

    if (productResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Produk tidak ditemukan.' });
    }

    const product = productResult.rows[0];
    if (product.stock < parsedQty) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: `Stok ${product.name} tersisa ${product.stock}.` });
    }

    const totalIdr = product.price_idr * parsedQty;

    await client.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [parsedQty, product.id]);

    const orderInsert = await client.query(
      `INSERT INTO orders (order_code, customer_name, whatsapp, address, notes, total_idr, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending')
       RETURNING id, order_code, customer_name, total_idr, status, created_at`,
      [
        orderCode,
        String(customer_name).trim(),
        String(whatsapp).trim(),
        String(address).trim(),
        notes ? String(notes).trim() : null,
        totalIdr,
      ]
    );

    const createdOrder = orderInsert.rows[0];

    await client.query(
      `INSERT INTO order_items (order_id, product_id, quantity, unit_price_idr, subtotal_idr)
       VALUES ($1, $2, $3, $4, $5)`,
      [createdOrder.id, product.id, parsedQty, product.price_idr, totalIdr]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      mode: 'neon',
      message: 'Pesanan berhasil disimpan ke database Neon PostgreSQL.',
      order: {
        ...createdOrder,
        product_name: product.name,
        quantity: parsedQty,
      },
    });
  } catch (err) {
    if (client) {
      try {
        await client.query('ROLLBACK');
      } catch (_) {
        // Abaikan error rollback jika koneksi sudah terputus
      }
    }
    return res.status(500).json({ error: 'Gagal memproses pesanan.', detail: err.message });
  } finally {
    if (client) {
      client.release();
    }
  }
});

// Fallback JSON untuk endpoint API yang tidak ditemukan
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server Toko Rokok berjalan di http://localhost:${PORT}`);
    if (!pool) {
      console.log('Catatan: DATABASE_URL belum diisi. Menjalankan mode demo. Atur .env untuk terhubung ke Neon.');
    }
  });
}

module.exports = app;

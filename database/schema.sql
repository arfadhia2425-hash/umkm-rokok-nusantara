-- Skema Database PostgreSQL untuk Neon (UMKM Rokok Lestari Kretek)
-- Jalankan file ini di Neon SQL Editor atau melalui: npm run db:init

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('SKT', 'SKM', 'Tembakau Linting')),
    description TEXT NOT NULL,
    tar_mg NUMERIC(4, 1) NOT NULL DEFAULT 0,
    nicotine_mg NUMERIC(3, 1) NOT NULL DEFAULT 0,
    isi_batang INTEGER NOT NULL DEFAULT 12,
    price_idr INTEGER NOT NULL CHECK (price_idr > 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    image_badge VARCHAR(40) NOT NULL DEFAULT 'Kretek',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    order_code VARCHAR(30) UNIQUE NOT NULL,
    customer_name VARCHAR(120) NOT NULL,
    whatsapp VARCHAR(30) NOT NULL,
    address TEXT NOT NULL,
    notes TEXT,
    total_idr INTEGER NOT NULL CHECK (total_idr >= 0),
    status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'diproses', 'dikirim', 'selesai', 'dibatalkan')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price_idr INTEGER NOT NULL CHECK (unit_price_idr > 0),
    subtotal_idr INTEGER NOT NULL CHECK (subtotal_idr > 0)
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

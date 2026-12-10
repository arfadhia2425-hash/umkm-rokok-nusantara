-- Data Awal Produk UMKM Rokok Lestari Kretek
-- Aman dijalankan berulang kali (menggunakan ON CONFLICT DO NOTHING)

INSERT INTO products (
    slug, name, category, description, tar_mg, nicotine_mg, isi_batang, price_idr, stock, image_badge
) VALUES
(
    'lestari-kretek-klasik-12',
    'Lestari Kretek Klasik',
    'SKT',
    'Sigaret Kretek Tangan racikan tradisional dengan tembakau Temanggung pilihan dan cengkeh Manado yang harum serta mantap.',
    34.0,
    2.1,
    12,
    18000,
    120,
    'SKT • 12 Batang'
),
(
    'lestari-rempah-wangi-12',
    'Lestari Rempah Wangi',
    'SKT',
    'Kretek tangan dengan sentuhan saus rempah kapulaga, kayu manis, dan madu hutan untuk tarikan halus dan aroma khas.',
    30.5,
    1.8,
    12,
    20000,
    85,
    'SKT • 12 Batang'
),
(
    'lestari-filter-emas-16',
    'Lestari Filter Emas',
    'SKM',
    'Sigaret Kretek Mesin berfilter dengan keseimbangan rasa gurih tembakau Srintil dan cengkeh rajangan halus.',
    28.0,
    1.7,
    16,
    25000,
    95,
    'SKM • 16 Batang'
),
(
    'lestari-mild-nusantara-16',
    'Lestari Mild Nusantara',
    'SKM',
    'Varian filter lebih ringan untuk penikmat kretek modern yang tetap mengutamakan cita rasa tembakau lokal.',
    14.5,
    1.0,
    16,
    26000,
    110,
    'SKM • 16 Batang'
),
(
    'tembakau-linting-kudus-50g',
    'Tembakau Linting Kudus (50g)',
    'Tembakau Linting',
    'Tembakau rajangan halus siap linting kemasan pouch 50 gram, lengkap dengan kertas papir tradisional.',
    0.0,
    0.0,
    50,
    32000,
    60,
    'Pouch • 50 Gram'
),
(
    'tembakau-linting-kopi-50g',
    'Tembakau Linting Aroma Kopi (50g)',
    'Tembakau Linting',
    'Perpaduan daun tembakau Jawa kering alami dengan sangrai kopi robusta Nusantara yang lembut di tenggorokan.',
    0.0,
    0.0,
    50,
    35000,
    45,
    'Pouch • 50 Gram'
)
ON CONFLICT (slug) DO NOTHING;

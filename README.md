# Website UMKM Rokok — HTML + CSS + Neon PostgreSQL

Website sederhana untuk UMKM rokok kretek & tembakau Nusantara menggunakan **HTML5** sebagai struktur, **CSS3** sebagai tampilan, **Node.js (Express)** sebagai API penghubung, dan **Neon Serverless PostgreSQL** sebagai database.

## Struktur Folder

- `public/index.html` — Struktur halaman web semantik (Hero, Katalog Produk, Proses Produksi, Form Pemesanan, Verifikasi Usia 21+, Peringatan Kesehatan).
- `public/styles.css` — Tampilan responsif bertema tembakau & rempah Nusantara.
- `public/app.js` — Interaksi filter produk, kalkulasi total pesanan, dan komunikasi API.
- `api/index.js` — Entry point Vercel Serverless Function yang mengekspor aplikasi Express.
- `vercel.json` — Konfigurasi routing `/api/*` ke `api/index.js` saat deploy ke Vercel.
- `database/schema.sql` — Definisi tabel `products`, `orders`, dan `order_items` untuk Neon PostgreSQL.
- `database/seed.sql` — Data awal 6 varian produk UMKM.
- `database/init-db.js` — Skrip untuk membuat tabel dan mengisi data awal ke Neon.
- `server.js` — Server Express yang menyajikan HTML/CSS dan REST API terhubung ke Neon.

## Cara Menjalankan Secara Lokal

1. Salin `.env.example` menjadi `.env`, lalu isi `DATABASE_URL` dari Neon Console:
   ```env
   DATABASE_URL=postgresql://user:password@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require
   PORT=3000
   ```
2. Pasang dependensi dan inisialisasi database Neon:
   ```bash
   npm install
   npm run db:init
   ```
3. Jalankan website:
   ```bash
   npm start
   ```
   Buka `http://localhost:3000` di browser.

## Cara Deploy ke Vercel + Neon

1. Push seluruh project (termasuk `api/index.js` dan `vercel.json`) ke repository Git Anda (GitHub/GitLab/Bitbucket).
2. Import project di [Vercel Dashboard](https://vercel.com/).
3. Buka **Project Settings → Environment Variables**, lalu tambahkan:
   - **Name:** `DATABASE_URL`
   - **Value:** Connection String Neon Anda (gunakan **Pooled connection** yang mengandung `-pooler`).
   - Centang **Production**, **Preview**, dan **Development**, lalu klik **Save**.
4. Lakukan **Deploy / Redeploy** agar Environment Variable aktif.

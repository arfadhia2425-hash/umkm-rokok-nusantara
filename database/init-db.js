require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Pool } = require('@neondatabase/serverless');

async function initDatabase() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('ERROR: DATABASE_URL belum diatur di file .env');
    console.error('Salin .env.example menjadi .env lalu masukkan connection string Neon Anda.');
    process.exit(1);
  }

  const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');

  const pool = new Pool({ connectionString: databaseUrl });
  try {
    console.log('Menghubungkan ke Neon PostgreSQL...');
    await pool.query(schemaSql);
    console.log('Tabel dan index berhasil dibuat.');

    await pool.query(seedSql);
    console.log('Data awal produk berhasil dimasukkan (seed).');
  } catch (err) {
    console.error('Gagal menginisialisasi database Neon:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

initDatabase();

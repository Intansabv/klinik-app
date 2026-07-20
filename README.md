# Klinik App

Aplikasi manajemen klinik berbasis web untuk mengelola data dokter, pasien, obat,
rekam medis, resep, dan pembayaran — dengan tiga peran pengguna: **Admin**,
**Dokter**, dan **Pasien**, masing-masing dengan akses dan dashboard sendiri.

## Fitur Utama

- **Autentikasi & Otorisasi** berbasis token (Laravel Sanctum) dengan kontrol
  akses per role (admin / dokter / pasien) di level middleware dan controller.
- **Manajemen Dokter & Pasien** — CRUD penuh oleh admin.
- **Manajemen Obat & Stok** — data obat dengan stok yang otomatis berkurang saat
  diresepkan.
- **Rekam Medis** — dokter mencatat keluhan, diagnosa, dan resep obat dalam satu
  transaksi; stok obat dikunci (row locking) saat proses penulisan resep untuk
  mencegah race condition.
- **Resep Obat** — terhubung ke rekam medis dan otomatis memvalidasi ketersediaan
  stok sebelum disimpan.
- **Pembayaran** — dihitung otomatis dari biaya periksa + total harga resep,
  dengan status `belum` / `lunas` dan validasi agar satu rekam medis tidak bisa
  dibayar dua kali.
- **Dashboard per Role** — admin, dokter, dan pasien masing-masing melihat data
  yang relevan dengan perannya saja.

## Tech Stack

**Backend**
- Laravel (PHP) — REST API
- Laravel Sanctum — autentikasi berbasis token
- Eloquent ORM + Migration + Factory + Seeder
- API Resource (`app/Http/Resources`) untuk format response yang konsisten
- Feature Test (PHPUnit) untuk skenario autentikasi, rekam medis, dan pembayaran

**Frontend**
- React (SPA) + React Router v7 untuk client-side routing
- Axios untuk komunikasi ke REST API
- Context API (`AuthContext`) untuk state autentikasi global
- Tailwind CSS untuk styling
- Vite sebagai build tool, terintegrasi dengan Laravel lewat `laravel-vite-plugin`

## Struktur Proyek

\```
app/
  Http/
    Controllers/Api/   -> Controller REST API per modul (Auth, Dokter, Pasien, Obat, RekamMedis, ResepObat, Pembayaran)
    Middleware/         -> EnsureRole (role-based access control)
    Resources/          -> API Resource untuk format response JSON
  Models/               -> Model Eloquent + relasi antar tabel

database/
  migrations/           -> Skema tabel (users, dokters, pasiens, obats, rekam_medis, resep_obats, pembayarans)
  factories/             -> Factory untuk seeding & testing
  seeders/               -> DatabaseSeeder (data dummy: 1 admin, 5 dokter, 15 pasien, dst.)

resources/js/
  pages/                -> Halaman per role (admin/, dokter/, pasien/) + Login
  components/            -> Komponen reusable (Sidebar, Modal, ProtectedRoute, ConfirmDialog)
  context/AuthContext.jsx -> State & logic autentikasi (login, logout, token)
  AppRouter.jsx          -> Definisi routing SPA + proteksi berdasarkan role

routes/
  api.php               -> Endpoint REST API (grup middleware per role)
  web.php               -> Entry point tunggal ke SPA React

tests/
  Feature/              -> Test end-to-end untuk RekamMedis & Pembayaran
\```

## Alur Peran (Role)

| Role   | Akses |
|--------|-------|
| Admin  | CRUD dokter & pasien, kelola obat, kelola pembayaran, lihat semua rekam medis |
| Dokter | Lihat data pasien, tulis rekam medis + resep, lihat rekam medis miliknya sendiri |
| Pasien | Lihat rekam medis miliknya sendiri, lihat status pembayaran miliknya sendiri |

## Instalasi & Menjalankan Proyek

### Prasyarat
- PHP >= 8.2 dan Composer
- Node.js >= 18 dan npm

### Langkah-langkah

1. **Install dependency backend**
   \```bash
   composer install
   \```

2. **Konfigurasi environment**
   \```bash
   cp .env.example .env
   php artisan key:generate
   \```
   Secara default proyek ini menggunakan SQLite (`database/database.sqlite`).
   Pastikan file tersebut ada:
   \```bash
   touch database/database.sqlite
   \```

3. **Migrasi & seeding database**
   \```bash
   php artisan migrate --seed
   \```
   Seeder akan membuat data awal:
   - 1 akun admin (`admin@klinik.test`)
   - 5 dokter, 15 pasien (email acak, lihat tabel `users`)
   - 10 obat, 20 rekam medis + resep + pembayaran

   > Password default untuk semua akun hasil seeder/factory adalah **`password`**.

4. **Install dependency frontend**
   \```bash
   npm install
   \```

5. **Jalankan proyek (backend + frontend sekaligus)**
   \```bash
   composer run dev
   \```
   Atau jalankan manual di dua terminal terpisah:
   \```bash
   php artisan serve      # backend di http://127.0.0.1:8000
   npm run dev            # Vite dev server untuk asset frontend
   \```

6. Buka `http://127.0.0.1:8000` di browser, lalu login menggunakan salah satu
   akun hasil seeding.

### Menjalankan Test

\```bash
php artisan test
\```

## Catatan Teknis

- Frontend berjalan sebagai SPA React di atas Laravel: `routes/web.php`
  mengarahkan semua request non-API ke satu view (`welcome.blade.php`), lalu
  React Router yang menangani navigasi di sisi klien.
- Autentikasi menggunakan token Bearer (Sanctum), disimpan di `localStorage`
  dan otomatis dilampirkan ke setiap request Axios.
- Validasi stok obat dan pencegahan race condition ditangani dengan
  `DB::transaction()` + `lockForUpdate()` pada `RekamMedisController@store`.
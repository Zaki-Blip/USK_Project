# Sertifikasi Siswa

Antarmuka web untuk program sertifikasi kompetensi siswa: peserta dapat mendaftar, memantau status verifikasi, dan melihat skema yang diikuti; admin dapat mengelola peserta dan skema sertifikasi.

Halaman utama dibangun ulang sebagai SPA React bergaya modern-minimal di atas Laravel, dengan data contoh yang disimpan di browser (tanpa backend autentikasi/database untuk alur SPA).

## Pratinjau

| Beranda | Masuk |
| --- | --- |
| ![Beranda](docs/screenshots/beranda.png) | ![Halaman masuk](docs/screenshots/masuk.png) |

| Ringkasan Admin | Ringkasan Peserta |
| --- | --- |
| ![Ringkasan admin](docs/screenshots/dashboard-admin.png) | ![Ringkasan peserta](docs/screenshots/dashboard-peserta.png) |

| Kelola Peserta | Kelola Skema |
| --- | --- |
| ![Kelola peserta](docs/screenshots/kelola-peserta.png) | ![Kelola skema](docs/screenshots/kelola-skema.png) |

## Fitur

- **Landing** — hero, alur sertifikasi, katalog skema dengan modal detail, tanya jawab, dan ajakan mendaftar.
- **Masuk & Daftar** — login/registrasi akun di browser, termasuk akses cepat sebagai Admin atau Peserta.
- **Ringkasan Admin** — statistik peserta, grafik tren pendaftaran, sebaran skema, dan aktivitas terbaru.
- **Ringkasan Peserta** — status verifikasi, timeline proses, kelengkapan data diri, dan pratinjau sertifikat digital.
- **Kelola Peserta (Admin)** — tambah, edit, hapus, cari, filter skema/status, urutkan, paginasi, drawer detail, dan ekspor CSV.
- **Kelola Skema (Admin)** — tambah, edit, hapus (skema yang masih dipakai peserta tidak dapat dihapus), filter kategori, dan modal detail.
- **Profil** — perbarui nama, email, dan data peserta; perubahan langsung tercermin di seluruh panel.
- **Lainnya** — notifikasi dengan tandai dibaca, beralih tampilan peserta/admin, drawer navigasi mobile, toast, dan halaman 404.

## Akun Contoh

| Peran | Email | Kata sandi |
| --- | --- | --- |
| Admin | `admin@sertifikasi.sch.id` | `sertifikasi2026` |
| Peserta | `raka.pratama@siswa.sch.id` | `sertifikasi2026` |

Tombol **Admin** dan **Peserta** di halaman masuk dapat dipakai untuk masuk cepat tanpa mengetik kredensial. Data contoh (6 skema, 24 peserta, notifikasi) tersimpan di `localStorage` browser; hapus `sertifikasi-siswa.store.v1` dan `sertifikasi-siswa.session.v1` dari localStorage untuk mengembalikan data ke kondisi awal.

## Teknologi

- Laravel 13 (PHP)
- React 19, React Router 7, Tailwind CSS 4, Lucide Icons
- Vite 8 (`@vitejs/plugin-react`, `laravel-vite-plugin`)
- Font Instrument Sans & Instrument Serif

## Menjalankan

Prasyarat: PHP 8.3+, Composer, Node.js, dan npm.

```bash
composer install
npm install
npm run build
php artisan serve
```

Buka `http://127.0.0.1:8000`.

Untuk pengembangan frontend dengan hot reload, jalankan `npm run dev` di terminal terpisah. Jika MySQL lokal tidak aktif, jalankan server dengan driver file/sqlite agar sesi Laravel tidak gagal:

```powershell
$env:SESSION_DRIVER='file'; $env:CACHE_STORE='array'; $env:DB_CONNECTION='sqlite'; php artisan serve
```

## Struktur Singkat

```
resources/js/
├── app.jsx                  # Entry React (createRoot)
├── AppRouter.jsx            # Rute SPA + proteksi halaman panel
├── context/AppContext.jsx   # State, autentikasi, dan persistensi localStorage
├── data/seed.js             # Data contoh (akun, skema, peserta, notifikasi)
├── lib/                     # Utilitas (format tanggal, CSV, unduh berkas, hook)
├── components/              # AppShell, modal, drawer, toast, komponen UI
└── pages/                   # Landing, AuthPage, Dashboard, Participants, Schemes, Profile, NotFound
resources/views/app.blade.php  # Shell HTML untuk SPA
routes/web.php                 # "/" -> shell SPA + fallback rute React
```

## Rute SPA

| Rute | Halaman |
| --- | --- |
| `/` | Landing |
| `/masuk` | Masuk |
| `/daftar` | Daftar akun peserta |
| `/panel` | Ringkasan (admin atau peserta) |
| `/panel/peserta` | Kelola peserta (admin) — mendukung `?tambah=1`, `?detail=ID`, `?skema=ID` |
| `/panel/skema` | Katalog & kelola skema |
| `/panel/profil` | Profil |
| `/keluar` | Keluar dari akun |
| lainnya | Halaman 404 |

Rute `/panel/*` memerlukan sesi masuk. Rute Laravel lama (`/login`, `/register`, `/dashboard`, resource `peserta` dan `skema`) tetap dipertahankan, namun navigasi aplikasi memakai rute React di atas.

## Build & Uji

```bash
npm run build      # build aset produksi ke public/build
php artisan test   # menjalankan test Laravel
```

> Catatan: `vite.config.js` memakai `build.rolldownOptions.preserveEntrySignatures: 'strict'` untuk menghindari bug tree-shaking Rolldown/Vite 8 yang menghapus graph entry React.

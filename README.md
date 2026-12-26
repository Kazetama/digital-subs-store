# subapps — Digital Subscription Store

**subapps** adalah platform e-commerce modern untuk penjualan aplikasi dan layanan langganan digital premium (AI, Streaming, Musik, Desain, hingga Produktivitas), dibangun menggunakan **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Drizzle ORM**, dan **Turso (libSQL)**.

---

## ✨ Fitur Utama

### 🛒 Storefront (Pengguna)
- **Katalog & Kategori Produk**: Pencarian, filter kategori, dan bagian *Most Purchased*.
- **Halaman Detail Produk (`/produk/[id]`)**: Pemilihan paket langganan, ketersediaan stok real-time, dan proses checkout.
- **Sistem Voucher**: Validasi kode diskon/promo secara langsung saat checkout (`/api/vouchers/validate`).
- **Pelacakan Transaksi (`/cek-transaksi`)**: Cek status pesanan dan riwayat transaksi pelanggan.
- **Testimoni & Tema**: Bagian ulasan pelanggan serta dukungan *Dark / Light Mode*.

### 🛠️ Admin Dashboard (`/dashboard`)
- **Ringkasan & Analitik (`/dashboard`)**: Pantauan performa toko, pesanan, dan metrik utama.
- **Manajemen Produk (`/dashboard/produk`)**: Pengelolaan info produk, paket langganan, dan stok akun digital terenkripsi (**AES-256-GCM**).
- **Manajemen Kategori & Voucher (`/dashboard/kategori`, `/dashboard/voucher`)**: CRUD kategori dan kode promo.
- **Manajemen Pesanan & Pelanggan (`/dashboard/pesanan`, `/dashboard/pelanggan`)**: Pemrosesan order dan data pelanggan.
- **Manajemen Konten & Pengaturan (`/dashboard/konten`, `/dashboard/pengaturan`)**: Pengaturan banner, ulasan/testimoni, akun admin, dan konfigurasi toko.
- **Autentikasi (`/login`)**: Sistem login berbasis session untuk akses dashboard admin.

---

## 🛠️ Teknologi yang Digunakan

- **Framework**: Next.js 16 (App Router) & React 19
- **Bahasa**: TypeScript
- **Styling & UI**: Tailwind CSS v4, shadcn/ui, Base UI, Lucide React
- **Database & ORM**: Turso (libSQL) & Drizzle ORM
- **Keamanan**: Enkripsi stok akun digital menggunakan **AES-256-GCM** (`STOCK_ENCRYPTION_KEY`)
- **Notifikasi / Integrasi**: WhatsApp helper (`src/lib/whatsapp.ts`)

---

## ⚙️ Konfigurasi Environment

Salin `.env.example` menjadi `.env.local` dan lengkapi variabel berikut:

```env
TURSO_DATABASE_URL="libsql://subapps-db-username.turso.io"
TURSO_AUTH_TOKEN=""
STOCK_ENCRYPTION_KEY=""
```

> Untuk pengujian lokal tanpa koneksi Turso cloud, Anda dapat menggunakan `TURSO_DATABASE_URL="file:local.db"`.

---

## 📄 Lisensi

**Proprietary / Commercial License (Berbayar)**

© 2026 **Kazetama**. Seluruh hak cipta dilindungi undang-undang.  
Perangkat lunak ini **bukan perangkat lunak gratis atau open-source**. Dilarang menyalin, memodifikasi, mendistribusikan ulang, atau menggunakan kode sumber ini untuk kepentingan komersial maupun non-komersial tanpa izin tertulis atau lisensi resmi dari pemilik.
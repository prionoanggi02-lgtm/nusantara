# Nusantara Travel & Rent Car — Sistem Informasi Pemesanan Travel & Rental Mobil (Next.js)

Aplikasi web **Next.js (App Router) + Tailwind CSS + Lucide React** untuk layanan **Travel Shuttle Executive** dan **Rental Mobil** PT Nusantara Travel & Rent Car, lengkap dengan pembayaran **Virtual Account & QRIS (siap Midtrans Snap)**, **E-Ticket digital siap cetak**, pencarian kode booking, serta **Admin Dashboard** dengan login dan sinkronisasi 2 arah.

---

## Cara Menjalankan di Browser (Lokal)

1. Buka terminal (PowerShell / VS Code Terminal) di folder proyek `d:\NUSA MANDIRI\PROJECT_`.
2. Install dependency (cukup sekali di awal):
   ```powershell
   npm install
   ```
3. Jalankan server development Next.js:
   ```powershell
   npm run dev
   ```
4. Buka browser (Chrome / Edge) dan kunjungi:
   - **Halaman Customer (Beranda)**: http://localhost:3000
   - **Tiket Travel**: http://localhost:3000/tiket-travel
   - **Rental Mobil**: http://localhost:3000/rental-mobil
   - **Cek Pesanan & E-Ticket**: http://localhost:3000/cek-pesanan
   - **Login Admin**: http://localhost:3000/admin/login *(Demo: `admin` / `admin123`)*

---

## Aktivasi Midtrans Sandbox (Opsional)

1. Salin `.env.example` menjadi `.env.local` lalu isi kunci dari https://dashboard.sandbox.midtrans.com (**Settings → Access Keys**):
   ```env
   NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=SB-Mid-client-XXXXXX
   MIDTRANS_SERVER_KEY=SB-Mid-server-XXXXXX
   NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION=false
   MIDTRANS_IS_PRODUCTION=false
   ```
2. Restart `npm run dev`. Jika belum diisi, pembayaran VA & QRIS otomatis berjalan dalam mode simulasi lokal.

---

## Deploy Gratis ke Vercel

1. Push repository ini ke GitHub.
2. Buka https://vercel.com → **Add New Project** → pilih repository GitHub Anda.
3. (Opsional) Tambahkan Environment Variables Midtrans di pengaturan Vercel, lalu klik **Deploy**.

# Web Event SMK Karya Guna 2 Bekasi

Sistem informasi manajemen event sekolah dan sertifikat elektronik. Publik melihat event yang sedang dibuka dan yang sudah selesai, peserta mendaftar dengan akun Google, dan sertifikat diterbitkan otomatis setelah panitia menandai peserta menyelesaikan event. Keaslian sertifikat dapat diverifikasi lewat nomor dan QR code.

Dokumen rancangan lengkap ada di PRODUCT.md. Skema database ada di `supabase/schema.sql`.

## Teknologi

Next.js 16, Supabase (PostgreSQL, Auth, Storage), pdf-lib untuk PDF sertifikat, Cloudflare Turnstile dan rate limiting untuk perlindungan formulir dan API.

## Menjalankan secara lokal

```bash
npm install
cp .env.example .env.local   # lalu isi nilainya, lihat bagian Konfigurasi
npm run dev
```

## Konfigurasi

### 1. Supabase

1. Buat project di supabase.com.
2. Buka SQL Editor, jalankan seluruh isi `supabase/schema.sql`. File ini membuat tabel, aturan Row Level Security, fungsi verifikasi sertifikat, dan tiga bucket storage (posters, assets, certificates).
3. Di Project Settings, salin Project URL, anon key, dan service role key ke `.env.local`.

### 2. Login Google

1. Di Google Cloud Console, buat OAuth client bertipe Web application.
2. Di Supabase Dashboard (Authentication, Providers, Google), aktifkan Google dan isi client ID serta client secret dari langkah sebelumnya.
3. Di Google Cloud Console, daftarkan redirect URL yang diberikan Supabase (berbentuk `https://<project>.supabase.co/auth/v1/callback`).
4. Di Supabase (Authentication, URL Configuration), isi Site URL dengan alamat website dan tambahkan `<alamat website>/auth/callback` ke Redirect URLs.

### 3. Admin pertama

Isi `ADMIN_EMAILS` di `.env.local` dengan email Google yang akan menjadi admin, pisahkan dengan koma bila lebih dari satu. Saat email itu pertama kali masuk, perannya otomatis menjadi admin. Admin berikutnya diatur dari halaman Pengaturan di panel admin.

### 4. Cloudflare Turnstile

Buat widget di Cloudflare Dashboard (Turnstile), lalu isi `NEXT_PUBLIC_TURNSTILE_SITE_KEY` dan `TURNSTILE_SECRET_KEY`. Tanpa kunci ini formulir tetap berjalan untuk pengujian, tetapi perlindungan anti robot tidak aktif.

### 5. Email pemberitahuan sertifikat (opsional)

Isi `RESEND_API_KEY` dan `EMAIL_FROM` untuk mengirim email saat sertifikat terbit. Tanpa keduanya sertifikat tetap terbit dan selalu bisa diunduh peserta dari dashboard.

## Alur utama

1. Admin membuat event dari panel admin.
2. Peserta masuk dengan Google dan mendaftar, mengisi nama untuk sertifikat.
3. Setelah event berjalan, admin membuka halaman peserta event, mencentang peserta yang menyelesaikan event, lalu menekan tombol tandai selesai.
4. Sistem menerbitkan sertifikat (nomor acak, PDF, QR verifikasi), mengirim email pemberitahuan bila dikonfigurasi, dan peserta mengunduhnya dari dashboard.

## Uji render sertifikat

```bash
npx tsx scripts/test-certificate.ts /tmp/sertifikat-uji.pdf
```

Menghasilkan satu PDF sertifikat contoh dari template bawaan sistem, tanpa perlu database.

## Deploy

Tahap pengujian: Vercel, dengan DNS domain diarahkan lewat Cloudflare (proxy aktif) supaya rate limiting dan Turnstile bekerja. Tahap akhir: server sekolah menjalankan `npm run build` dan `npm run start` (atau Docker), Supabase tetap di cloud.

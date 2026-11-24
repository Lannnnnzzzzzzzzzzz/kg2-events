# Panduan Pemakaian Web Event dan Sertifikat Elektronik
## SMK Karya Guna 2 Bekasi

Aplikasi ini adalah website event sekolah: pengunjung bisa melihat event yang sedang dibuka dan yang sudah selesai, peserta mendaftar dengan akun Google, admin mengelola peserta, dan sertifikat elektronik diterbitkan otomatis setelah admin menandai peserta selesai. Setiap sertifikat punya nomor dan QR code yang bisa diverifikasi publik.

---

## A. Yang dibutuhkan sebelum mulai

1. Komputer dengan Node.js versi 20 atau lebih baru (cek dengan perintah `node -v`).
2. Akun Supabase (gratis di https://supabase.com), untuk database dan login.
3. Akun Google Cloud (untuk tombol Masuk dengan Google).
4. Akun Cloudflare (untuk Turnstile, pelindung form dari bot). Opsional, website tetap jalan tanpa ini.
5. Akun Resend (untuk email pemberitahuan sertifikat). Opsional.

## B. Pasang database di Supabase

1. Masuk ke https://supabase.com, buat project baru (beri nama bebas, misalnya kg2-event).
2. Tunggu project selesai dibuat, lalu buka menu SQL Editor.
3. Buka file `supabase/schema.sql` dari folder proyek ini, salin seluruh isinya, tempel di SQL Editor, lalu klik Run. Langkah ini membuat semua tabel, aturan keamanan, dan tempat penyimpanan file (poster, aset, sertifikat).
4. Buka Project Settings, lalu API. Catat tiga hal ini untuk langkah D:
   - Project URL
   - anon public key
   - service_role key (simpan baik baik, jangan dibagikan)

## C. Aktifkan Masuk dengan Google

1. Di Supabase, buka menu Authentication, lalu Providers, pilih Google.
2. Di situ ada Callback URL (redirect URL) dari Supabase. Salin alamat itu.
3. Buka https://console.cloud.google.com, buat project baru.
4. Buka menu APIs and Services, lalu Credentials, buat OAuth client ID tipe Web application.
5. Di kolom Authorized redirect URIs, tempel Callback URL dari Supabase tadi, lalu buat. Kamu akan mendapat Client ID dan Client Secret.
6. Kembali ke Supabase (Authentication, Providers, Google), aktifkan, lalu isi Client ID dan Client Secret tadi, simpan.
7. Di Supabase, buka Authentication, lalu URL Configuration. Isi Site URL dengan alamat website kamu (saat percobaan di komputer sendiri: `http://localhost:3000`).

## D. Atur file .env.local

1. Di folder proyek, salin file `.env.example` menjadi `.env.local`.
2. Isi nilainya:
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL dari Supabase
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon public key
   - `SUPABASE_SERVICE_ROLE_KEY` = service_role key
   - `NEXT_PUBLIC_SITE_URL` = alamat website (saat percobaan: `http://localhost:3000`)
   - Kredensial admin panel (lihat bagian F untuk penjelasannya):
     - `ADMIN_USERNAME` = nama pengguna admin, bebas kamu tentukan, contoh `panitia`
     - `ADMIN_PASSWORD_HASH` = hash kata sandi, buat dengan perintah di bawah
     - `ADMIN_SESSION_SECRET` = teks acak penanda tangan sesi, dibuatkan juga oleh perintah di bawah

   Perintah membuat hash dan secret (jalankan dari folder proyek, Node.js):

   ```
   node scripts/admin-hash.mjs "kata-sandi-admin-kamu"
   ```

   Salin dua baris hasil perintah itu ke `.env.local`. Kata sandi aslinya tidak disimpan di mana pun, yang disimpan hanya hash-nya. Semua akun yang masuk dengan Google otomatis berstatus peserta, tidak ada akun Google yang bisa menjadi admin.
3. Opsional, Cloudflare Turnstile (pelindung form pendaftaran dan verifikasi):
   - Buat widget di Cloudflare Dashboard, menu Turnstile, untuk domain website kamu.
   - Isi `NEXT_PUBLIC_TURNSTILE_SITE_KEY` dan `TURNSTILE_SECRET_KEY`.
4. Opsional, email pemberitahuan sertifikat (Resend):
   - Tambahkan dua baris di `.env.local`: `RESEND_API_KEY` (dari dashboard Resend) dan `EMAIL_FROM` (alamat pengirim, misalnya `Sertifikat KG2 <sertifikat@domainsekolah.sch.id>`).
   - Tanpa ini website tetap jalan, hanya saja email pemberitahuan tidak terkirim.

## E. Jalankan websitenya

Di terminal, dari folder proyek:

```
npm install
npm run dev
```

Buka http://localhost:3000 di browser. Untuk mode produksi di server:

```
npm run build
npm run start
```

Cara paling mudah untuk online: deploy ke Vercel (https://vercel.com). Impor folder proyek ini, lalu isi semua nilai `.env.local` tadi di menu Environment Variables project Vercel, lalu deploy. Setelah dapat alamat Vercel, jangan lupa mengganti Site URL di Supabase (langkah C.7) dan `NEXT_PUBLIC_SITE_URL` dengan alamat itu.

## F. Cara memakai sebagai admin

Panel admin sengaja disembunyikan dari menu website. Tidak ada tombol Admin di halaman publik, dan akun Google siapa pun (termasuk milik panitia) hanya berstatus peserta.

1. Buka alamat website ditambah `/admin`, contoh `http://localhost:3000/admin`. Kamu akan diarahkan ke halaman Login Admin.
2. Masuk dengan `ADMIN_USERNAME` dan kata sandi yang hash-nya kamu pasang di `.env.local` (langkah D). Sesi admin berlaku 8 jam, keluar lewat tombol Keluar Admin di panel.
3. Isi panel admin:
   - Ringkasan: jumlah event, peserta, dan sertifikat.
   - Event: buat event baru (judul, poster, tanggal, kuota, deskripsi), ubah, atau hapus.
   - Peserta: lihat pendaftar per event, setujui atau tolak, tandai hadir atau selesai (bisa satuan atau banyak sekaligus). Begitu peserta ditandai selesai, sertifikatnya langsung diterbitkan.
   - Sertifikat: terbitkan ulang, cabut, atau koreksi nama (koreksi hanya sebelum diterbitkan).
   - Pengaturan: ganti template sertifikat, nama dan jabatan penandatangan, serta gambar tanda tangan.
   - Ekspor peserta ke file CSV ada di halaman peserta per event.
4. Mengganti kata sandi admin: jalankan lagi `node scripts/admin-hash.mjs "kata-sandi-baru"`, ganti nilai `ADMIN_PASSWORD_HASH` (dan `ADMIN_SESSION_SECRET` bila ingin semua sesi lama langsung tidak berlaku), lalu jalankan ulang server.

Pengaman panel admin:
- Kata sandi hanya disimpan sebagai hash scrypt, tidak pernah apa adanya.
- Sesi admin berupa cookie httpOnly bertanda tangan HMAC yang kedaluwarsa dalam 8 jam.
- Login dibatasi: 5 kali gagal dari alamat yang sama dikunci 15 menit, dan pesan errornya selalu sama (tidak membocorkan username atau kata sandi mana yang salah).
- Seluruh data hanya diakses lewat query terparameter dari Supabase, jadi tidak ada celah SQL injection dari form mana pun, termasuk halaman verifikasi publik.

## G. Cara memakai sebagai peserta

1. Buka website, pilih event, klik Daftar, lalu masuk dengan Google.
2. Isi nama untuk sertifikat (nama ini yang tercetak, periksa ejaannya), lalu kirim pendaftaran.
3. Pantau status di Dashboard. Setelah admin menandai selesai, sertifikat muncul di dashboard dan bisa diunduh sebagai PDF.
4. Keaslian sertifikat bisa dicek siapa pun di halaman Verifikasi dengan memasukkan nomor sertifikat atau memindai QR code di sertifikat.

## H. Kalau ada masalah

- Halaman menampilkan pemberitahuan konfigurasi: berarti `.env.local` belum lengkap atau Supabase belum terhubung. Periksa lagi langkah B dan D.
- Tombol Masuk dengan Google gagal: periksa Callback URL di Google Cloud (langkah C) dan Site URL di Supabase.
- Sertifikat gagal diterbitkan: pastikan `SUPABASE_SERVICE_ROLE_KEY` terisi benar.
- Setelah mengganti nilai `.env.local`, jalankan ulang servernya (`npm run dev` atau deploy ulang di Vercel).

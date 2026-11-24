# PRODUCT.md

## Product
Web Event SMK Karya Guna 2 Bekasi: sistem informasi manajemen event sekolah dan sertifikat elektronik. Satu tempat bagi publik untuk melihat event sekolah, bagi peserta untuk mendaftar dan mengunduh sertifikat, dan bagi panitia untuk mengelola semuanya.

## Users
- Pengunjung publik: orang tua, calon peserta, pihak yang memverifikasi sertifikat.
- Peserta: siswa dan peserta umum yang mendaftar event, masuk dengan akun Google.
- Admin atau panitia: guru dan staf sekolah yang mengelola event, peserta, dan sertifikat. Akses dibatasi daftar putih email.

## Jobs to be done
- Pengunjung menemukan event yang sedang dibuka dan yang sudah selesai, lalu membaca detailnya.
- Peserta mendaftar event, memantau statusnya, dan mengunduh sertifikat setelah dinyatakan selesai.
- Admin membuat event, menyetujui pendaftaran, menandai penyelesaian, menerbitkan dan mencabut sertifikat.
- Pihak ketiga memverifikasi keaslian sertifikat lewat nomor atau QR code.

## Truths (from the owner, 21 Nov 2026)
- Judul tema dari Pak Ihsan, pembimbing di sekolah. Judul laporan yang diusulkan: Rancang Bangun Sistem Informasi Manajemen Event dan Sertifikat Elektronik Berbasis Web di SMK Karya Guna 2 Bekasi.
- Stack dikunci: Next.js, Supabase (PostgreSQL), pdf-lib, Cloudflare (Turnstile dan rate limiting).
- Sertifikat mengikuti pola Dicoding: tinggal di dashboard peserta, diunduh setelah login. Email hanya pemberitahuan.
- Nama di sertifikat berasal dari data pendaftaran yang diverifikasi admin dan dikunci, bukan dari ketikan bebas.
- Identitas visual mengikuti website resmi sekolah smkkg2.sch.id: hijau tua #006739, aksen kuning #FFC600, logo resmi sekolah.
- Aturan pembangunan: tanpa emoji di antarmuka (ikon SVG), tanpa data dummy, filter antislop selama pengerjaan.
- Deploy pengujian di Vercel dengan domain cadangan milik pengembang, target akhir server sekolah.

## Success
Peserta bisa mendaftar dan menerima sertifikat tanpa proses manual di luar sistem; panitia mengelola event tanpa spreadsheet terpisah; sertifikat palsu langsung ketahuan dari halaman verifikasi.

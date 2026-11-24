// Membuat hash kata sandi admin + secret sesi untuk .env.local
//
// Cara pakai:
//   node scripts/admin-hash.mjs "kata-sandi-admin-kamu"
//
// Salin hasil cetakan ke file .env.local:
//   ADMIN_USERNAME=panitia
//   ADMIN_PASSWORD_HASH=<hasil di bawah>
//   ADMIN_SESSION_SECRET=<hasil di bawah>
//
// Kata sandi tidak pernah disimpan apa adanya di mana pun.

import { randomBytes, scryptSync } from "crypto";

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error(
    'Kata sandi wajib diisi dan minimal 10 karakter. Contoh: node scripts/admin-hash.mjs "kata-sandi-saya"',
  );
  process.exit(1);
}

const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });

console.log("");
console.log("Tambahkan ke .env.local:");
console.log("");
console.log(
  `ADMIN_PASSWORD_HASH=scrypt:16384:8:1:${salt.toString("base64")}:${hash.toString("base64")}`,
);
console.log(`ADMIN_SESSION_SECRET=${randomBytes(32).toString("hex")}`);
console.log("");
console.log("Jangan bagikan dua nilai ini ke siapa pun.");

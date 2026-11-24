import { createHmac, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Auth admin terpisah dari login peserta (Google/Supabase).
// Kredensial admin hanya ada di env server, tidak ada di database,
// jadi tidak ada jalur dari akun peserta menuju hak admin.
//
// Env yang dibutuhkan:
// - ADMIN_USERNAME        nama pengguna admin
// - ADMIN_PASSWORD_HASH   hash scrypt, buat dengan: node scripts/admin-hash.mjs
// - ADMIN_SESSION_SECRET  teks acak panjang penanda tangan sesi

export const ADMIN_COOKIE = "kg2_admin_session";
const SESSION_MAX_AGE = 60 * 60 * 8; // 8 jam

export interface AdminSession {
  username: string;
}

export function isAdminConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_USERNAME &&
      process.env.ADMIN_PASSWORD_HASH &&
      process.env.ADMIN_SESSION_SECRET,
  );
}

// ---------- Kata sandi (scrypt) ----------
// Format hash: scrypt:16384:8:1:<salt base64>:<hash base64>

export function verifyAdminPassword(
  password: string,
  storedHash: string,
): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const n = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  if (!Number.isInteger(n) || !Number.isInteger(r) || !Number.isInteger(p)) {
    return false;
  }
  const salt = Buffer.from(parts[4], "base64");
  const expected = Buffer.from(parts[5], "base64");
  if (expected.length === 0) return false;
  let actual: Buffer;
  try {
    actual = scryptSync(password, salt, expected.length, { N: n, r, p });
  } catch {
    return false;
  }
  return timingSafeEqual(actual, expected);
}

export function checkAdminCredentials(
  username: string,
  password: string,
): boolean {
  const expectedUser = process.env.ADMIN_USERNAME ?? "";
  const storedHash = process.env.ADMIN_PASSWORD_HASH ?? "";

  // Bandingkan username dengan waktu konstan. Bila panjangnya beda,
  // tetap lakukan perbandingan dummy supaya waktu respons tidak bocor.
  const a = Buffer.from(username);
  const b = Buffer.from(expectedUser);
  const userOk =
    a.length === b.length ? timingSafeEqual(a, b) : false;
  if (a.length !== b.length) {
    timingSafeEqual(a, a);
  }

  // Selalu verifikasi kata sandi (hash asli atau dummy) supaya waktu
  // respons tidak membedakan username salah dan kata sandi salah.
  const DUMMY_HASH =
    "scrypt:16384:8:1:AAAAAAAAAAAAAAAAAAAAAA==:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==";
  const passwordOk = verifyAdminPassword(
    password,
    userOk ? storedHash : DUMMY_HASH,
  );
  return userOk && passwordOk;
}

// ---------- Sesi (cookie bertanda tangan HMAC SHA-256) ----------

function sign(payloadB64: string, secret: string): string {
  return createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

export function createAdminToken(username: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET!;
  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(
    JSON.stringify({ u: username, iat: now, exp: now + SESSION_MAX_AGE }),
  ).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}

export function verifyAdminToken(token: string): AdminSession | null {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload, secret);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as {
      u?: string;
      exp?: number;
    };
    if (!data.u || !data.exp) return null;
    if (data.exp < Math.floor(Date.now() / 1000)) return null;
    if (data.u !== process.env.ADMIN_USERNAME) return null;
    return { username: data.u };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  if (!isAdminConfigured()) return null;
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

// Untuk halaman dan server action admin: tanpa sesi sah, lempar ke
// halaman login admin.
export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

export function adminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  };
}

// ---------- Pembatas percobaan login ----------
// Memori per proses: cukup untuk satu instance server. Kunci = alamat IP.
// 5 kegagalan beruntun mengunci 15 menit.

const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;
const attempts = new Map<string, { fails: number; lockedUntil: number }>();

export function isLoginLocked(key: string): boolean {
  const entry = attempts.get(key);
  if (!entry) return false;
  if (entry.lockedUntil > Date.now()) return true;
  if (entry.lockedUntil > 0) attempts.delete(key);
  return false;
}

export function recordLoginFailure(key: string): void {
  const entry = attempts.get(key) ?? { fails: 0, lockedUntil: 0 };
  entry.fails += 1;
  if (entry.fails >= MAX_FAILS) {
    entry.lockedUntil = Date.now() + LOCK_MS;
    entry.fails = 0;
  }
  attempts.set(key, entry);
}

export function clearLoginFailures(key: string): void {
  attempts.delete(key);
}

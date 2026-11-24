import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  checkAdminCredentials,
  clearLoginFailures,
  createAdminToken,
  isAdminConfigured,
  isLoginLocked,
  recordLoginFailure,
} from "@/lib/admin-auth";

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "local";
}

export async function POST(request: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "Login admin belum dikonfigurasi di server." },
      { status: 503 },
    );
  }

  const key = clientKey(request);
  if (isLoginLocked(key)) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan gagal. Coba lagi dalam 15 menit." },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    username?: unknown;
    password?: unknown;
  } | null;
  const username =
    typeof body?.username === "string" ? body.username.slice(0, 64) : "";
  const password =
    typeof body?.password === "string" ? body.password.slice(0, 256) : "";

  if (!username || !password || !checkAdminCredentials(username, password)) {
    recordLoginFailure(key);
    // Perlambat tebakan beruntun tanpa mengunci pengguna yang sah.
    await new Promise((resolve) => setTimeout(resolve, 400));
    return NextResponse.json(
      { error: "Username atau kata sandi salah." },
      { status: 401 },
    );
  }

  clearLoginFailures(key);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(
    ADMIN_COOKIE,
    createAdminToken(username),
    adminCookieOptions(),
  );
  return response;
}

// Verifikasi token Cloudflare Turnstile di sisi server.
// Bila secret key belum dipasang, fungsi ini mengembalikan true supaya
// alur tetap bisa diuji lokal. Di produksi secret key wajib dipasang,
// dan tanpa token yang valid pendaftaran akan ditolak di sini.
export async function verifyTurnstile(token: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;

  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret, response: token }),
      },
    );
    const data = (await response.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/config";
import { verifyTurnstile } from "@/lib/turnstile";
import { rateLimit } from "@/lib/ratelimit";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Konfigurasi server belum lengkap." },
      { status: 503 },
    );
  }
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "tidak-dikenal";
  if (!rateLimit(`verifikasi:${ip}`, 10, 60_000)) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan. Tunggu satu menit lalu coba lagi." },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    number?: string;
    turnstileToken?: string;
  } | null;
  const number = body?.number?.trim().toUpperCase() ?? "";
  if (!number) {
    return NextResponse.json(
      { error: "Nomor sertifikat wajib diisi." },
      { status: 400 },
    );
  }

  const human = await verifyTurnstile(body?.turnstileToken ?? null);
  if (!human) {
    return NextResponse.json(
      { error: "Verifikasi anti robot gagal. Muat ulang halaman lalu coba lagi." },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("verify_certificate", {
    p_number: number,
  });
  if (error) {
    return NextResponse.json(
      { error: "Pemeriksaan belum bisa dilakukan. Coba lagi beberapa saat lagi." },
      { status: 500 },
    );
  }

  const row = Array.isArray(data) ? data[0] : null;
  if (!row) {
    return NextResponse.json({ found: false });
  }
  return NextResponse.json({
    found: true,
    certificate_number: row.certificate_number,
    participant_name: row.participant_name,
    event_title: row.event_title,
    issued_at: row.issued_at,
    revoked: row.revoked_at !== null,
  });
}

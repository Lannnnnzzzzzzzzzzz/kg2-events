import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/config";
import { verifyTurnstile } from "@/lib/turnstile";
import { rateLimit } from "@/lib/ratelimit";
import type { SchoolEvent } from "@/lib/types";
import { eventPhase } from "@/lib/types";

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
  if (!rateLimit(`daftar:${ip}`, 10, 60_000)) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi." },
      { status: 429 },
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json(
      { error: "Kamu harus masuk dulu sebelum mendaftar." },
      { status: 401 },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    eventId?: string;
    certificateName?: string;
    phone?: string;
    institution?: string;
    turnstileToken?: string;
  } | null;

  const certificateName = body?.certificateName?.trim() ?? "";
  const phone = body?.phone?.trim() ?? "";
  const institution = body?.institution?.trim() ?? "";
  if (!body?.eventId || certificateName.length < 3 || !phone || !institution) {
    return NextResponse.json(
      { error: "Semua kolom wajib diisi, dan nama sertifikat minimal 3 huruf." },
      { status: 400 },
    );
  }

  const human = await verifyTurnstile(body.turnstileToken ?? null);
  if (!human) {
    return NextResponse.json(
      { error: "Verifikasi anti robot gagal. Muat ulang halaman lalu coba lagi." },
      { status: 400 },
    );
  }

  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", body.eventId)
    .single();
  if (!event) {
    return NextResponse.json(
      { error: "Event tidak ditemukan." },
      { status: 404 },
    );
  }
  const schoolEvent = event as SchoolEvent;
  if (eventPhase(schoolEvent) === "selesai" || !schoolEvent.registration_open) {
    return NextResponse.json(
      { error: "Pendaftaran event ini sudah ditutup." },
      { status: 400 },
    );
  }

  if (schoolEvent.quota !== null) {
    const { count } = await supabase
      .from("registrations")
      .select("id", { count: "exact", head: true })
      .eq("event_id", schoolEvent.id)
      .neq("status", "ditolak");
    if ((count ?? 0) >= schoolEvent.quota) {
      return NextResponse.json(
        { error: "Kuota event ini sudah penuh." },
        { status: 400 },
      );
    }
  }

  const { error } = await supabase.from("registrations").insert({
    event_id: schoolEvent.id,
    user_id: user.id,
    certificate_name: certificateName,
    phone,
    institution,
    status: "terdaftar",
  });
  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "Kamu sudah terdaftar di event ini." },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "Pendaftaran gagal disimpan. Coba lagi beberapa saat lagi." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}

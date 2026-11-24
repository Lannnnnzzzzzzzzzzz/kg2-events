import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isServiceRoleConfigured } from "@/lib/config";
import type { Certificate, Registration } from "@/lib/types";

// Unduh sertifikat. Dua jalan yang sah:
// 1. Pemilik sertifikat (atau admin) yang sedang masuk.
// 2. Tautan dari email pemberitahuan yang membawa token acak sertifikat.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const token = new URL(request.url).searchParams.get("token");

  if (!isServiceRoleConfigured()) {
    return NextResponse.json(
      { error: "Konfigurasi server belum lengkap." },
      { status: 503 },
    );
  }

  const admin = createAdminClient();
  const { data: certificate } = await admin
    .from("certificates")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  const cert = certificate as Certificate | null;
  if (!cert || !cert.pdf_path) {
    return NextResponse.json(
      { error: "Sertifikat tidak ditemukan." },
      { status: 404 },
    );
  }
  if (cert.revoked_at) {
    return NextResponse.json(
      { error: "Sertifikat ini sudah dicabut oleh panitia." },
      { status: 410 },
    );
  }

  let allowed = false;
  if (token && token === cert.verification_token) {
    allowed = true;
  } else {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data: registration } = await admin
        .from("registrations")
        .select("user_id")
        .eq("id", cert.registration_id)
        .maybeSingle();
      const { data: profile } = await admin
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      allowed =
        (registration as Pick<Registration, "user_id"> | null)?.user_id ===
          user.id || profile?.role === "admin";
    }
  }

  if (!allowed) {
    return NextResponse.json(
      { error: "Kamu tidak punya akses ke sertifikat ini." },
      { status: 403 },
    );
  }

  const { data: signed, error } = await admin.storage
    .from("certificates")
    .createSignedUrl(cert.pdf_path, 120, {
      download: `sertifikat-${cert.certificate_number}.pdf`,
    });
  if (error || !signed) {
    return NextResponse.json(
      { error: "File sertifikat belum bisa diambil. Coba lagi nanti." },
      { status: 500 },
    );
  }
  return NextResponse.redirect(signed.signedUrl);
}

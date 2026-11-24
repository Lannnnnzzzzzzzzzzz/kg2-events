import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminSession } from "@/lib/admin-auth";
import { isServiceRoleConfigured } from "@/lib/config";
import { issueCertificate } from "@/lib/certificate";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Hanya admin yang bisa mengelola sertifikat." },
      { status: 403 },
    );
  }
  if (!isServiceRoleConfigured()) {
    return NextResponse.json(
      { error: "Service role key belum dipasang di server." },
      { status: 503 },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    action?: string;
    certificateId?: string;
    registrationId?: string;
  } | null;

  if (body?.action === "cabut" && body.certificateId) {
    const admin = createAdminClient();
    const { error } = await admin
      .from("certificates")
      .update({ revoked_at: new Date().toISOString() })
      .eq("id", body.certificateId);
    if (error) {
      return NextResponse.json(
        { error: "Sertifikat gagal dicabut." },
        { status: 500 },
      );
    }
    return NextResponse.json({ ok: true });
  }

  if (body?.action === "terbitkan" && body.registrationId) {
    try {
      await issueCertificate(body.registrationId);
      return NextResponse.json({ ok: true });
    } catch {
      return NextResponse.json(
        { error: "Sertifikat gagal diterbitkan ulang." },
        { status: 500 },
      );
    }
  }

  return NextResponse.json(
    { error: "Permintaan tidak lengkap." },
    { status: 400 },
  );
}

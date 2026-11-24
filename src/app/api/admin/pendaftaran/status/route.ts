import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminSession } from "@/lib/admin-auth";
import { issueCertificate } from "@/lib/certificate";
import { isServiceRoleConfigured } from "@/lib/config";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Hanya admin yang bisa mengubah status peserta." },
      { status: 403 },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    ids?: string[];
    status?: string;
  } | null;
  const ids = body?.ids ?? [];
  const status = body?.status;
  if (
    ids.length === 0 ||
    (status !== "selesai" && status !== "ditolak" && status !== "terdaftar")
  ) {
    return NextResponse.json(
      { error: "Permintaan tidak lengkap." },
      { status: 400 },
    );
  }

  const supabase = createAdminClient();

  if (status === "selesai") {
    if (!isServiceRoleConfigured()) {
      return NextResponse.json(
        {
          error:
            "Service role key belum dipasang di server, sertifikat belum bisa diterbitkan.",
        },
        { status: 503 },
      );
    }
    let issued = 0;
    const failures: string[] = [];
    for (const id of ids) {
      try {
        await issueCertificate(id);
        issued += 1;
      } catch {
        failures.push(id);
      }
    }
    if (failures.length > 0 && issued === 0) {
      return NextResponse.json(
        { error: "Sertifikat gagal diterbitkan. Periksa konfigurasi server." },
        { status: 500 },
      );
    }
    return NextResponse.json({ updated: ids.length, issued });
  }

  const { error } = await supabase
    .from("registrations")
    .update({
      status,
      completed_at: null,
    })
    .in("id", ids);
  if (error) {
    return NextResponse.json(
      { error: "Status gagal diperbarui." },
      { status: 500 },
    );
  }
  return NextResponse.json({ updated: ids.length, issued: 0 });
}

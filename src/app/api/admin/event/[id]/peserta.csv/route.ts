import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminSession } from "@/lib/admin-auth";
import type { Registration } from "@/lib/types";

function csvCell(value: string | null): string {
  const text = value ?? "";
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session) {
    return new Response("Khusus admin.", { status: 403 });
  }
  const { id } = await params;
  const supabase = createAdminClient();

  const { data: registrations } = await supabase
    .from("registrations")
    .select("*")
    .eq("event_id", id)
    .order("registered_at", { ascending: true });
  const regs = (registrations as Registration[] | null) ?? [];

  const userIds = [...new Set(regs.map((r) => r.user_id))];
  const emailById = new Map<string, string>();
  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, email")
      .in("id", userIds);
    for (const p of profiles ?? []) emailById.set(p.id, p.email);
  }

  const lines = [
    ["Nama Sertifikat", "Email", "WhatsApp", "Asal", "Status", "Tanggal Daftar"]
      .map(csvCell)
      .join(","),
    ...regs.map((reg) =>
      [
        reg.certificate_name,
        emailById.get(reg.user_id) ?? "",
        reg.phone,
        reg.institution,
        reg.status,
        reg.registered_at,
      ]
        .map(csvCell)
        .join(","),
    ),
  ];

  return new Response(`﻿${lines.join("\r\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="peserta-${id}.csv"`,
    },
  });
}

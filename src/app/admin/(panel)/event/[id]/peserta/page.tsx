import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Registration, SchoolEvent } from "@/lib/types";
import PesertaTable, { type PesertaRow } from "@/components/PesertaTable";

export const metadata: Metadata = { title: "Peserta Event" };
export const dynamic = "force-dynamic";

export default async function PesertaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createAdminClient();

  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .single();
  if (!event) notFound();
  const schoolEvent = event as SchoolEvent;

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

  const regIds = regs.map((r) => r.id);
  const certRegs = new Set<string>();
  if (regIds.length > 0) {
    const { data: certs } = await supabase
      .from("certificates")
      .select("registration_id, revoked_at")
      .in("registration_id", regIds);
    for (const c of certs ?? []) {
      if (!c.revoked_at) certRegs.add(c.registration_id);
    }
  }

  const rows: PesertaRow[] = regs.map((reg) => ({
    id: reg.id,
    certificate_name: reg.certificate_name,
    email: emailById.get(reg.user_id) ?? "",
    phone: reg.phone,
    institution: reg.institution,
    status: reg.status,
    registered_at: reg.registered_at,
    hasCertificate: certRegs.has(reg.id),
  }));

  return (
    <div>
      <Link
        href="/admin/event"
        className="text-sm font-bold text-pine-700 hover:text-pine-800"
      >
        Kembali ke daftar event
      </Link>
      <h1 className="mt-4 text-2xl font-extrabold tracking-[-0.01em] text-ink-950 sm:text-3xl">
        Peserta: {schoolEvent.title}
      </h1>
      <p className="mt-1 max-w-[65ch] text-sm leading-relaxed text-ink-500">
        Centang peserta yang sudah mengikuti event sampai selesai, lalu
        gunakan tombol tandai selesai. Sertifikat mereka terbit saat itu juga
        dan muncul di dashboard peserta.
      </p>
      <div className="mt-7">
        <PesertaTable eventId={id} rows={rows} />
      </div>
    </div>
  );
}

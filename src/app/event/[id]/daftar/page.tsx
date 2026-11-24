import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import type { SchoolEvent } from "@/lib/types";
import { eventPhase } from "@/lib/types";
import { formatDateRange } from "@/lib/format";
import DaftarForm from "@/components/DaftarForm";
import { ConfigNotice, EmptyState } from "@/components/states";
import { IconCalendar, IconMapPin } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function DaftarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isSupabaseConfigured()) {
    return (
      <>
        <ConfigNotice />
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
          <EmptyState
            title="Pendaftaran belum bisa dibuka"
            description="Konfigurasi server belum lengkap. Setelah kunci Supabase dipasang, formulir pendaftaran event akan tampil di halaman ini."
          />
        </div>
      </>
    );
  }

  const profile = await requireProfile(`/event/${id}/daftar`);
  const supabase = await createClient();

  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .single();
  if (!event) notFound();
  const schoolEvent = event as SchoolEvent;

  const { data: existing } = await supabase
    .from("registrations")
    .select("id")
    .eq("event_id", id)
    .eq("user_id", profile.id)
    .maybeSingle();
  if (existing) redirect("/dashboard");

  const closed =
    eventPhase(schoolEvent) === "selesai" || !schoolEvent.registration_open;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Link
        href={`/event/${id}`}
        className="text-sm font-bold text-pine-700 hover:text-pine-800"
      >
        Kembali ke detail event
      </Link>

      <h1 className="mt-5 text-3xl font-extrabold tracking-[-0.02em] text-ink-950">
        Daftar: {schoolEvent.title}
      </h1>
      <div className="mt-3 space-y-1.5 text-sm text-ink-500">
        <p className="flex items-center gap-2">
          <IconCalendar className="h-4 w-4 text-pine-700" />
          {formatDateRange(schoolEvent.starts_at, schoolEvent.ends_at)}
        </p>
        {schoolEvent.location ? (
          <p className="flex items-center gap-2">
            <IconMapPin className="h-4 w-4 text-pine-700" />
            {schoolEvent.location}
          </p>
        ) : null}
      </div>

      <div className="mt-8 rounded-2xl border border-line bg-white p-6 sm:p-8">
        {closed ? (
          <EmptyState
            title="Pendaftaran sudah ditutup"
            description="Event ini sudah selesai atau pendaftarannya sedang ditutup panitia, jadi formulir tidak bisa dikirim."
          />
        ) : (
          <DaftarForm
            eventId={id}
            defaultName={profile.full_name ?? ""}
          />
        )}
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import type { Certificate, Registration, SchoolEvent } from "@/lib/types";
import { formatDateShort } from "@/lib/format";
import { ConfigNotice, EmptyState } from "@/components/states";
import { IconAward, IconCalendar, IconDownload } from "@/components/icons";

export const metadata: Metadata = { title: "Dashboard Saya" };
export const dynamic = "force-dynamic";

interface Row extends Registration {
  event: SchoolEvent | null;
  certificate: Certificate | null;
}

function statusLabel(row: Row): { text: string; gold: boolean } {
  if (row.certificate && !row.certificate.revoked_at) {
    return { text: "Sertifikat terbit", gold: true };
  }
  if (row.certificate?.revoked_at) {
    return { text: "Sertifikat dicabut", gold: false };
  }
  switch (row.status) {
    case "selesai":
      return { text: "Selesai, sertifikat diproses", gold: false };
    case "ditolak":
      return { text: "Pendaftaran ditolak", gold: false };
    default:
      return { text: "Terdaftar", gold: false };
  }
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ baru?: string }>;
}) {
  const { baru } = await searchParams;

  if (!isSupabaseConfigured()) {
    return (
      <>
        <ConfigNotice />
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <EmptyState
            title="Dashboard belum bisa ditampilkan"
            description="Konfigurasi server belum lengkap. Setelah kunci Supabase dipasang, halaman ini berisi daftar event yang kamu ikuti dan sertifikatmu."
          />
        </div>
      </>
    );
  }

  const profile = await requireProfile("/dashboard");
  const supabase = await createClient();

  const { data: registrations } = await supabase
    .from("registrations")
    .select("*")
    .eq("user_id", profile.id)
    .order("registered_at", { ascending: false });

  const regs = (registrations as Registration[] | null) ?? [];
  const eventIds = [...new Set(regs.map((r) => r.event_id))];
  const regIds = regs.map((r) => r.id);

  const eventsById = new Map<string, SchoolEvent>();
  if (eventIds.length > 0) {
    const { data: events } = await supabase
      .from("events")
      .select("*")
      .in("id", eventIds);
    for (const event of (events as SchoolEvent[] | null) ?? []) {
      eventsById.set(event.id, event);
    }
  }

  const certByReg = new Map<string, Certificate>();
  if (regIds.length > 0) {
    const { data: certs } = await supabase
      .from("certificates")
      .select("*")
      .in("registration_id", regIds);
    for (const cert of (certs as Certificate[] | null) ?? []) {
      certByReg.set(cert.registration_id, cert);
    }
  }

  const rows: Row[] = regs.map((reg) => ({
    ...reg,
    event: eventsById.get(reg.event_id) ?? null,
    certificate: certByReg.get(reg.id) ?? null,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-[-0.02em] text-ink-950">
        Halo, {profile.full_name ?? profile.email}
      </h1>
      <p className="mt-2 max-w-[65ch] text-base leading-relaxed text-ink-500">
        Ini daftar event yang kamu ikuti dan sertifikat yang sudah diterbitkan
        untukmu.
      </p>

      {baru ? (
        <p
          role="status"
          className="mt-6 rounded-2xl border border-pine-200 bg-pine-50 px-5 py-4 text-sm leading-relaxed text-pine-900"
        >
          Pendaftaranmu berhasil dikirim. Panitia akan menandai
          penyelesaianmu setelah event berlangsung, dan sertifikat akan muncul
          di halaman ini.
        </p>
      ) : null}

      <div className="mt-8">
        {rows.length === 0 ? (
          <EmptyState
            title="Kamu belum mengikuti event apa pun"
            description="Setelah mendaftar di salah satu event, status pendaftaran dan sertifikatmu akan tampil di sini."
            action={
              <Link
                href="/#daftar-event"
                className="inline-flex h-11 items-center rounded-xl bg-pine-700 px-5 text-sm font-bold text-white transition-colors hover:bg-pine-800"
              >
                Lihat event yang dibuka
              </Link>
            }
          />
        ) : (
          <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
            {rows.map((row) => {
              const label = statusLabel(row);
              const downloadable =
                row.certificate && !row.certificate.revoked_at;
              return (
                <div
                  key={row.id}
                  className="flex flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:px-6"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-pine-50 text-pine-700">
                    <IconAward className="h-6 w-6" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold leading-snug text-ink-950">
                      {row.event ? (
                        <Link
                          href={`/event/${row.event.id}`}
                          className="hover:text-pine-800"
                        >
                          {row.event.title}
                        </Link>
                      ) : (
                        "Event"
                      )}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-500">
                      <span className="inline-flex items-center gap-1.5">
                        <IconCalendar className="h-4 w-4 text-pine-700" />
                        {row.event
                          ? formatDateShort(row.event.starts_at)
                          : ""}
                      </span>
                      <span>
                        Nama sertifikat: {row.certificate_name}
                      </span>
                      {row.certificate ? (
                        <span>Nomor: {row.certificate.certificate_number}</span>
                      ) : null}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                        label.gold
                          ? "bg-gold-400 text-pine-950"
                          : "bg-pine-100 text-pine-800"
                      }`}
                    >
                      {label.text}
                    </span>
                    {downloadable ? (
                      <a
                        href={`/api/sertifikat/${row.certificate!.id}`}
                        className="inline-flex h-11 items-center gap-2 rounded-xl bg-pine-700 px-4 text-sm font-bold text-white transition-colors hover:bg-pine-800"
                      >
                        <IconDownload className="h-5 w-5" />
                        Unduh
                      </a>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

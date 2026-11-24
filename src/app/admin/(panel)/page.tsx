import type { Metadata } from "next";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import type { SchoolEvent } from "@/lib/types";
import { eventPhase } from "@/lib/types";
import { formatDateShort } from "@/lib/format";
import { EmptyState } from "@/components/states";
import { IconChevronRight, IconPlus } from "@/components/icons";

export const metadata: Metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const supabase = createAdminClient();

  const [
    { count: totalEvents },
    { count: totalRegistrations },
    { count: totalCertificates },
    { data: events },
  ] = await Promise.all([
    supabase.from("events").select("id", { count: "exact", head: true }),
    supabase
      .from("registrations")
      .select("id", { count: "exact", head: true })
      .neq("status", "ditolak"),
    supabase
      .from("certificates")
      .select("id", { count: "exact", head: true })
      .is("revoked_at", null),
    supabase
      .from("events")
      .select("*")
      .order("starts_at", { ascending: false })
      .limit(5),
  ]);

  const recent = (events as SchoolEvent[] | null) ?? [];

  const stats = [
    { label: "Total event", value: totalEvents ?? 0 },
    { label: "Total pendaftaran aktif", value: totalRegistrations ?? 0 },
    { label: "Sertifikat terbit dan berlaku", value: totalCertificates ?? 0 },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-[-0.01em] text-ink-950 sm:text-3xl">
            Ringkasan
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Angka di bawah ini dihitung langsung dari database saat halaman
            dibuka.
          </p>
        </div>
        <Link
          href="/admin/event/baru"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-pine-700 px-5 text-sm font-bold text-white transition-colors hover:bg-pine-800"
        >
          <IconPlus className="h-5 w-5" />
          Buat event
        </Link>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-line bg-white px-5 py-5"
          >
            <p className="text-3xl font-extrabold tabular-nums text-pine-800">
              {stat.value}
            </p>
            <p className="mt-1 text-sm font-medium text-ink-500">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-lg font-extrabold text-ink-950">
        Event terbaru
      </h2>
      <div className="mt-4">
        {recent.length === 0 ? (
          <EmptyState
            title="Belum ada event yang dibuat"
            description="Buat event pertama untuk membuka pendaftaran peserta. Setelah event berjalan dan peserta ditandai selesai, sertifikat akan terbit dari panel ini."
            action={
              <Link
                href="/admin/event/baru"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-pine-700 px-5 text-sm font-bold text-white transition-colors hover:bg-pine-800"
              >
                <IconPlus className="h-5 w-5" />
                Buat event pertama
              </Link>
            }
          />
        ) : (
          <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
            {recent.map((event) => (
              <Link
                key={event.id}
                href={`/admin/event/${event.id}/peserta`}
                className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-pine-50"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-bold text-ink-950">
                    {event.title}
                  </p>
                  <p className="mt-0.5 text-sm text-ink-500">
                    {formatDateShort(event.starts_at)} ·{" "}
                    {eventPhase(event) === "selesai"
                      ? "Sudah selesai"
                      : event.registration_open
                        ? "Pendaftaran dibuka"
                        : "Pendaftaran ditutup"}
                  </p>
                </div>
                <IconChevronRight className="h-5 w-5 shrink-0 text-ink-300 transition-colors group-hover:text-pine-700" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

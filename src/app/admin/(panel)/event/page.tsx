import type { Metadata } from "next";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import type { SchoolEvent } from "@/lib/types";
import { eventPhase } from "@/lib/types";
import { formatDateShort } from "@/lib/format";
import { deleteEvent } from "@/app/admin/actions";
import { EmptyState } from "@/components/states";
import { IconPencil, IconPlus, IconTrash, IconUsers } from "@/components/icons";

export const metadata: Metadata = { title: "Kelola Event" };
export const dynamic = "force-dynamic";

export default async function AdminEventListPage() {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("events")
    .select("*")
    .order("starts_at", { ascending: false });
  const events = (data as SchoolEvent[] | null) ?? [];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-[-0.01em] text-ink-950 sm:text-3xl">
            Kelola Event
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Buat event baru, ubah detailnya, atau buka daftar pesertanya.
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

      <div className="mt-7">
        {events.length === 0 ? (
          <EmptyState
            title="Belum ada event"
            description="Event yang kamu buat akan tampil di sini dan langsung muncul di halaman utama website."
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
          <div className="overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-[13px] uppercase tracking-[0.04em] text-ink-500">
                  <th scope="col" className="px-5 py-3.5 font-bold">Event</th>
                  <th scope="col" className="px-5 py-3.5 font-bold">Tanggal</th>
                  <th scope="col" className="px-5 py-3.5 font-bold">Status</th>
                  <th scope="col" className="px-5 py-3.5 font-bold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {events.map((event) => (
                  <tr key={event.id} className="align-top">
                    <td className="px-5 py-4">
                      <p className="font-bold text-ink-950">{event.title}</p>
                      {event.location ? (
                        <p className="mt-0.5 text-[13px] text-ink-500">
                          {event.location}
                        </p>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 tabular-nums text-ink-700">
                      {formatDateShort(event.starts_at)}
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center rounded-full bg-pine-100 px-3 py-1 text-xs font-bold text-pine-800">
                        {eventPhase(event) === "selesai"
                          ? "Sudah selesai"
                          : event.registration_open
                            ? "Pendaftaran dibuka"
                            : "Pendaftaran ditutup"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/admin/event/${event.id}/peserta`}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-pine-50 px-3 text-[13px] font-bold text-pine-800 transition-colors hover:bg-pine-100"
                        >
                          <IconUsers className="h-4 w-4" />
                          Peserta
                        </Link>
                        <Link
                          href={`/admin/event/${event.id}`}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-pine-50 px-3 text-[13px] font-bold text-pine-800 transition-colors hover:bg-pine-100"
                        >
                          <IconPencil className="h-4 w-4" />
                          Ubah
                        </Link>
                        <form action={deleteEvent}>
                          <input type="hidden" name="id" value={event.id} />
                          <button
                            type="submit"
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-red-50 px-3 text-[13px] font-bold text-red-800 transition-colors hover:bg-red-100"
                          >
                            <IconTrash className="h-4 w-4" />
                            Hapus
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

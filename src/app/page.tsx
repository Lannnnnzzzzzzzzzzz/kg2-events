import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import type { SchoolEvent } from "@/lib/types";
import EventList, { type EventListItem } from "@/components/EventList";
import { ConfigNotice, ErrorState } from "@/components/states";
import { IconArrowRight, IconQr, IconShieldCheck } from "@/components/icons";

export const dynamic = "force-dynamic";

async function loadEvents(): Promise<{
  items: EventListItem[] | null;
  error: string | null;
}> {
  const supabase = await createClient();
  const { data: events, error } = await supabase
    .from("events")
    .select("*")
    .order("starts_at", { ascending: false });
  if (error) {
    return {
      items: null,
      error:
        "Data event belum bisa dimuat dari server. Coba muat ulang halaman ini beberapa saat lagi.",
    };
  }

  const { data: registrations } = await supabase
    .from("registrations")
    .select("event_id, status");
  const counts = new Map<string, number>();
  for (const row of registrations ?? []) {
    if (row.status !== "ditolak") {
      counts.set(row.event_id, (counts.get(row.event_id) ?? 0) + 1);
    }
  }

  const items = (events as SchoolEvent[]).map((event) => ({
    ...event,
    registeredCount: counts.get(event.id) ?? 0,
  }));
  return { items, error: null };
}

export default async function HomePage() {
  const configured = isSupabaseConfigured();
  const { items, error } = configured
    ? await loadEvents()
    : { items: null, error: null };

  return (
    <>
      <section className="bg-pine-900 text-white">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-16">
          <div className="hero-rise max-w-3xl">
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-[-0.02em] sm:text-5xl">
              Event sekolah dengan sertifikat yang bisa dibuktikan
              keasliannya
            </h1>
            <p className="mt-5 max-w-[62ch] text-base leading-relaxed text-pine-100 sm:text-lg">
              Lihat event SMK Karya Guna 2 Bekasi yang sedang dibuka, daftar
              sebagai peserta, selesaikan kegiatannya, lalu unduh sertifikat
              elektronik dari dashboard kamu. Setiap sertifikat memiliki nomor
              dan QR code untuk verifikasi.
            </p>
          </div>
          <div className="hero-rise-late mt-8 flex flex-wrap gap-3">
            <a
              href="#daftar-event"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-gold-400 px-6 text-sm font-bold text-pine-950 transition-colors hover:bg-gold-500"
            >
              Lihat event yang dibuka
              <IconArrowRight className="h-5 w-5" />
            </a>
            <Link
              href="/verifikasi"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-pine-300 px-6 text-sm font-bold text-white transition-colors hover:bg-pine-800"
            >
              <IconShieldCheck className="h-5 w-5 text-gold-400" />
              Verifikasi sertifikat
            </Link>
          </div>
        </div>
        <div className="h-1 bg-gold-400" aria-hidden />
      </section>

      {!configured && <ConfigNotice />}

      <section
        id="daftar-event"
        className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6"
      >
        <h2 className="text-2xl font-extrabold tracking-[-0.01em] text-ink-950 sm:text-3xl">
          Daftar Event
        </h2>
        <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-ink-500 sm:text-base">
          Event yang sedang berlangsung masih menerima peserta. Event yang
          sudah selesai tersimpan sebagai arsip, dan sertifikatnya tetap dapat
          diunduh peserta yang menyelesaikannya.
        </p>
        <div className="mt-7">
          {error ? (
            <ErrorState message={error} />
          ) : items ? (
            <EventList items={items} />
          ) : (
            <ErrorState message="Konfigurasi server belum lengkap, data event belum bisa ditampilkan." />
          )}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
        <div className="flex flex-col gap-6 rounded-2xl bg-pine-700 px-6 py-8 text-white sm:px-10 md:flex-row md:items-center">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-pine-800 text-gold-400">
            <IconQr className="h-7 w-7" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-extrabold tracking-[-0.01em] sm:text-2xl">
              Punya sertifikat dari event kami? Cek keasliannya
            </h2>
            <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-pine-100 sm:text-base">
              Masukkan nomor sertifikat atau pindai QR code yang tercetak di
              sertifikat. Bila nomornya terdaftar, nama peserta dan event-nya
              akan tampil. Bila tidak, sertifikat itu tidak diterbitkan oleh
              sistem ini.
            </p>
          </div>
          <Link
            href="/verifikasi"
            className="inline-flex h-12 shrink-0 items-center gap-2 self-start rounded-xl bg-white px-6 text-sm font-bold text-pine-800 transition-colors hover:bg-pine-50 md:self-center"
          >
            Buka halaman verifikasi
            <IconArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </>
  );
}

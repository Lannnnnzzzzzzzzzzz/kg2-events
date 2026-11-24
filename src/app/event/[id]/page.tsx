import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import type { Registration, SchoolEvent } from "@/lib/types";
import { eventPhase } from "@/lib/types";
import { formatDateRange } from "@/lib/format";
import { ConfigNotice, EmptyState } from "@/components/states";
import {
  IconAward,
  IconCalendar,
  IconCheck,
  IconMapPin,
  IconUsers,
} from "@/components/icons";

export const dynamic = "force-dynamic";

async function loadEvent(id: string) {
  const supabase = await createClient();
  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .single();
  if (!event) return null;

  const { count } = await supabase
    .from("registrations")
    .select("id", { count: "exact", head: true })
    .eq("event_id", id)
    .neq("status", "ditolak");

  const profile = await getCurrentProfile();
  let myRegistration: Registration | null = null;
  if (profile) {
    const { data } = await supabase
      .from("registrations")
      .select("*")
      .eq("event_id", id)
      .eq("user_id", profile.id)
      .maybeSingle();
    myRegistration = (data as Registration | null) ?? null;
  }

  return {
    event: event as SchoolEvent,
    registeredCount: count ?? 0,
    profile,
    myRegistration,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (!isSupabaseConfigured()) return { title: "Detail Event" };
  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select("title")
    .eq("id", id)
    .single();
  return { title: data?.title ?? "Detail Event" };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isSupabaseConfigured()) {
    return (
      <>
        <ConfigNotice />
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <EmptyState
            title="Detail event belum bisa ditampilkan"
            description="Konfigurasi server belum lengkap. Setelah kunci Supabase dipasang, halaman ini menampilkan poster, jadwal, lokasi, dan tombol pendaftaran event."
          />
        </div>
      </>
    );
  }

  const loaded = await loadEvent(id);
  if (!loaded) notFound();
  const { event, registeredCount, profile, myRegistration } = loaded;
  const phase = eventPhase(event);
  const quotaFull =
    event.quota !== null && registeredCount >= event.quota;
  const canRegister =
    phase === "berlangsung" &&
    event.registration_open &&
    !quotaFull &&
    !myRegistration;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/#daftar-event"
        className="text-sm font-bold text-pine-700 hover:text-pine-800"
      >
        Kembali ke daftar event
      </Link>

      <div className="mt-5 grid gap-10 lg:grid-cols-[1.65fr_1fr]">
        <div>
          <h1 className="text-3xl font-extrabold leading-tight tracking-[-0.02em] text-ink-950 sm:text-4xl">
            {event.title}
          </h1>

          {event.poster_url ? (
            <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-2xl bg-pine-100">
              <Image
                src={event.poster_url}
                alt={`Poster ${event.title}`}
                fill
                sizes="(max-width: 1024px) 100vw, 640px"
                className="object-cover"
                priority
              />
            </div>
          ) : null}

          <div className="mt-8">
            <h2 className="text-lg font-extrabold text-ink-950">
              Tentang event ini
            </h2>
            {event.description ? (
              <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-ink-700">
                {event.description}
              </p>
            ) : (
              <p className="mt-3 text-base leading-relaxed text-ink-500">
                Panitia belum menuliskan deskripsi untuk event ini.
              </p>
            )}
          </div>

          <div className="mt-8 flex gap-4 rounded-2xl bg-pine-50 px-5 py-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-pine-700">
              <IconAward className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm font-bold text-ink-950">
                Sertifikat elektronik untuk peserta yang menyelesaikan event
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink-700">
                Setelah panitia menandai kehadiranmu sebagai selesai,
                sertifikat akan terbit di dashboard dan bisa diunduh. Setiap
                sertifikat memiliki nomor dan QR code yang dapat diverifikasi
                siapa pun.
              </p>
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-2xl border border-line bg-white p-6 lg:sticky lg:top-28">
          <h2 className="text-base font-extrabold text-ink-950">
            Jadwal dan pendaftaran
          </h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div className="flex gap-3">
              <IconCalendar className="mt-0.5 h-5 w-5 shrink-0 text-pine-700" />
              <div>
                <dt className="font-bold text-ink-950">Waktu</dt>
                <dd className="mt-0.5 leading-relaxed text-ink-700">
                  {formatDateRange(event.starts_at, event.ends_at)}
                </dd>
              </div>
            </div>
            {event.location ? (
              <div className="flex gap-3">
                <IconMapPin className="mt-0.5 h-5 w-5 shrink-0 text-pine-700" />
                <div>
                  <dt className="font-bold text-ink-950">Lokasi</dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-700">
                    {event.location}
                  </dd>
                </div>
              </div>
            ) : null}
            <div className="flex gap-3">
              <IconUsers className="mt-0.5 h-5 w-5 shrink-0 text-pine-700" />
              <div>
                <dt className="font-bold text-ink-950">Peserta</dt>
                <dd className="mt-0.5 leading-relaxed text-ink-700">
                  {event.quota !== null
                    ? `${registeredCount} dari ${event.quota} kuota terisi`
                    : `${registeredCount} peserta sudah terdaftar`}
                </dd>
              </div>
            </div>
          </dl>

          <div className="mt-6 border-t border-line pt-5">
            {myRegistration ? (
              <div className="flex gap-3 rounded-xl bg-pine-50 px-4 py-3.5">
                <IconCheck className="mt-0.5 h-5 w-5 shrink-0 text-pine-700" />
                <p className="text-sm leading-relaxed text-ink-700">
                  Kamu sudah terdaftar di event ini dengan status{" "}
                  <strong className="font-bold text-ink-950">
                    {myRegistration.status}
                  </strong>
                  . Pantau sertifikatmu di dashboard.
                </p>
              </div>
            ) : phase === "selesai" ? (
              <p className="text-sm leading-relaxed text-ink-700">
                Event ini sudah selesai, pendaftaran tidak dibuka lagi.
              </p>
            ) : !event.registration_open ? (
              <p className="text-sm leading-relaxed text-ink-700">
                Pendaftaran event ini sedang ditutup oleh panitia.
              </p>
            ) : quotaFull ? (
              <p className="text-sm leading-relaxed text-ink-700">
                Kuota event ini sudah penuh.
              </p>
            ) : profile ? (
              <Link
                href={`/event/${event.id}/daftar`}
                className="flex h-12 items-center justify-center rounded-xl bg-pine-700 px-6 text-sm font-bold text-white transition-colors hover:bg-pine-800"
              >
                Daftar event ini
              </Link>
            ) : (
              <Link
                href={`/masuk?next=${encodeURIComponent(`/event/${event.id}/daftar`)}`}
                className="flex h-12 items-center justify-center rounded-xl bg-pine-700 px-6 text-sm font-bold text-white transition-colors hover:bg-pine-800"
              >
                Masuk untuk mendaftar
              </Link>
            )}
            {canRegister && !profile ? (
              <p className="mt-3 text-center text-[13px] leading-relaxed text-ink-500">
                Pendaftaran memakai akun Google, tanpa password baru.
              </p>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}

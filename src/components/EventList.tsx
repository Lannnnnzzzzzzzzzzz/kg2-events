"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { SchoolEvent } from "@/lib/types";
import { eventPhase } from "@/lib/types";
import { formatDateShort, formatTime } from "@/lib/format";
import { EmptyState } from "@/components/states";
import {
  IconCalendar,
  IconChevronRight,
  IconMapPin,
  IconUsers,
} from "@/components/icons";

export interface EventListItem extends SchoolEvent {
  registeredCount: number;
}

function StatusChip({ event, count }: { event: SchoolEvent; count: number }) {
  const phase = eventPhase(event);
  if (phase === "selesai") {
    return (
      <span className="inline-flex items-center rounded-full bg-pine-100 px-3 py-1 text-xs font-bold text-pine-800">
        Sudah selesai
      </span>
    );
  }
  if (!event.registration_open) {
    return (
      <span className="inline-flex items-center rounded-full bg-pine-100 px-3 py-1 text-xs font-bold text-pine-800">
        Pendaftaran ditutup
      </span>
    );
  }
  if (event.quota !== null && count >= event.quota) {
    return (
      <span className="inline-flex items-center rounded-full bg-pine-100 px-3 py-1 text-xs font-bold text-pine-800">
        Kuota penuh
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-gold-400 px-3 py-1 text-xs font-bold text-pine-950">
      Pendaftaran dibuka
    </span>
  );
}

function EventRow({ item }: { item: EventListItem }) {
  const start = new Date(item.starts_at);
  const day = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(start);
  const month = new Intl.DateTimeFormat("id-ID", {
    month: "short",
    timeZone: "Asia/Jakarta",
  }).format(start);

  return (
    <Link
      href={`/event/${item.id}`}
      className="group flex gap-4 px-4 py-5 transition-colors hover:bg-pine-50 sm:gap-5 sm:px-6"
    >
      {item.poster_url ? (
        <span className="relative hidden h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-pine-100 sm:block">
          <Image
            src={item.poster_url}
            alt={`Poster ${item.title}`}
            fill
            sizes="80px"
            className="object-cover"
          />
        </span>
      ) : (
        <span className="hidden h-24 w-20 shrink-0 flex-col items-center justify-center rounded-xl bg-pine-700 text-white sm:flex">
          <span className="text-2xl font-extrabold leading-none">{day}</span>
          <span className="mt-1 text-xs font-bold uppercase tracking-[0.08em] text-gold-400">
            {month}
          </span>
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-base font-bold leading-snug text-ink-950 sm:text-lg">
            {item.title}
          </span>
          <StatusChip event={item} count={item.registeredCount} />
        </span>
        <span className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-500">
          <span className="inline-flex items-center gap-1.5">
            <IconCalendar className="h-4 w-4 text-pine-700" />
            {formatDateShort(item.starts_at)}, {formatTime(item.starts_at)}
          </span>
          {item.location ? (
            <span className="inline-flex items-center gap-1.5">
              <IconMapPin className="h-4 w-4 text-pine-700" />
              {item.location}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5">
            <IconUsers className="h-4 w-4 text-pine-700" />
            {item.quota !== null
              ? `${item.registeredCount} dari ${item.quota} peserta`
              : `${item.registeredCount} peserta terdaftar`}
          </span>
        </span>
        {item.description ? (
          <span className="mt-2 line-clamp-2 block max-w-[68ch] text-sm leading-relaxed text-ink-700">
            {item.description}
          </span>
        ) : null}
      </span>
      <span className="flex shrink-0 items-center text-ink-300 transition-colors group-hover:text-pine-700">
        <IconChevronRight className="h-6 w-6" />
      </span>
    </Link>
  );
}

export default function EventList({ items }: { items: EventListItem[] }) {
  const [tab, setTab] = useState<"berlangsung" | "selesai">("berlangsung");
  const berlangsung = items.filter((item) => eventPhase(item) === "berlangsung");
  const selesai = items.filter((item) => eventPhase(item) === "selesai");
  const visible = tab === "berlangsung" ? berlangsung : selesai;

  const tabClass = (active: boolean) =>
    `flex h-11 flex-1 items-center justify-center rounded-xl px-4 text-sm font-bold transition-colors sm:flex-none sm:px-6 ${
      active
        ? "bg-pine-700 text-white"
        : "text-ink-700 hover:bg-pine-50 hover:text-pine-800"
    }`;

  return (
    <div>
      <div
        role="tablist"
        aria-label="Filter event"
        className="flex gap-2 rounded-2xl border border-line bg-white p-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "berlangsung"}
          onClick={() => setTab("berlangsung")}
          className={tabClass(tab === "berlangsung")}
        >
          Sedang Berlangsung ({berlangsung.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "selesai"}
          onClick={() => setTab("selesai")}
          className={tabClass(tab === "selesai")}
        >
          Sudah Selesai ({selesai.length})
        </button>
      </div>

      <div className="mt-5">
        {visible.length === 0 ? (
          <EmptyState
            title={
              tab === "berlangsung"
                ? "Belum ada event yang sedang dibuka"
                : "Belum ada event yang selesai"
            }
            description={
              tab === "berlangsung"
                ? "Saat sekolah membuka event baru, event tersebut akan muncul di sini lengkap dengan tombol pendaftarannya."
                : "Event yang sudah lewat akan tersimpan di sini sebagai arsip, dan sertifikatnya tetap bisa diunduh peserta dari dashboard."
            }
          />
        ) : (
          <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
            {visible.map((item) => (
              <EventRow key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

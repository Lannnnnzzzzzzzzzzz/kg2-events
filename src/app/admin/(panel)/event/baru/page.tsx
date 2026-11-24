import type { Metadata } from "next";
import EventForm from "@/app/admin/(panel)/event/EventForm";

export const metadata: Metadata = { title: "Buat Event" };

export default function BuatEventPage() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-[-0.01em] text-ink-950 sm:text-3xl">
        Buat Event Baru
      </h1>
      <p className="mt-1 max-w-[62ch] text-sm leading-relaxed text-ink-500">
        Isi detail event di bawah ini. Event langsung tampil di halaman utama
        setelah disimpan, dan statusnya berjalan otomatis mengikuti tanggal.
      </p>
      <div className="mt-7 rounded-2xl border border-line bg-white p-6 sm:p-8">
        <EventForm />
      </div>
    </div>
  );
}

import Link from "next/link";
import type { SchoolEvent } from "@/lib/types";
import { toJakartaInputValue } from "@/lib/datetime";
import { saveEvent } from "@/app/admin/actions";

export default function EventForm({ event }: { event?: SchoolEvent }) {
  const inputClass =
    "h-12 w-full rounded-xl border border-line bg-white px-4 text-[15px] text-ink-950 placeholder:text-ink-300 focus:border-pine-600 focus:outline-none";
  const labelClass = "mb-2 block text-sm font-bold text-ink-950";

  return (
    <form action={saveEvent} className="space-y-6">
      <input type="hidden" name="id" value={event?.id ?? ""} />
      <input
        type="hidden"
        name="current_poster_url"
        value={event?.poster_url ?? ""}
      />
      <input
        type="hidden"
        name="current_template_url"
        value={event?.certificate_template_url ?? ""}
      />

      <div>
        <label htmlFor="title" className={labelClass}>
          Judul event
        </label>
        <input
          id="title"
          name="title"
          required
          maxLength={160}
          defaultValue={event?.title ?? ""}
          placeholder="Contoh: Lomba Kompetensi Siswa Tingkat Sekolah"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>
          Deskripsi
        </label>
        <textarea
          id="description"
          name="description"
          rows={5}
          defaultValue={event?.description ?? ""}
          placeholder="Ceritakan isi event, siapa pesertanya, dan apa yang akan dilakukan peserta."
          className="w-full rounded-xl border border-line bg-white px-4 py-3 text-[15px] leading-relaxed text-ink-950 placeholder:text-ink-300 focus:border-pine-600 focus:outline-none"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="starts_at" className={labelClass}>
            Mulai (waktu Jakarta)
          </label>
          <input
            id="starts_at"
            name="starts_at"
            type="datetime-local"
            required
            defaultValue={
              event ? toJakartaInputValue(event.starts_at) : undefined
            }
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="ends_at" className={labelClass}>
            Selesai (waktu Jakarta)
          </label>
          <input
            id="ends_at"
            name="ends_at"
            type="datetime-local"
            required
            defaultValue={
              event ? toJakartaInputValue(event.ends_at) : undefined
            }
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="location" className={labelClass}>
            Lokasi
          </label>
          <input
            id="location"
            name="location"
            maxLength={160}
            defaultValue={event?.location ?? ""}
            placeholder="Contoh: Aula SMK Karya Guna 2 Bekasi"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="quota" className={labelClass}>
            Kuota peserta (kosongkan bila tanpa batas)
          </label>
          <input
            id="quota"
            name="quota"
            type="number"
            min={1}
            defaultValue={event?.quota ?? ""}
            placeholder="Contoh: 100"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="poster" className={labelClass}>
          Poster event {event?.poster_url ? "(sudah ada, unggah untuk mengganti)" : ""}
        </label>
        <input
          id="poster"
          name="poster"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="block w-full text-sm text-ink-700 file:mr-4 file:h-11 file:rounded-xl file:border-0 file:bg-pine-50 file:px-4 file:text-sm file:font-bold file:text-pine-800 hover:file:bg-pine-100"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="signatory_name" className={labelClass}>
            Nama penandatangan sertifikat
          </label>
          <input
            id="signatory_name"
            name="signatory_name"
            maxLength={120}
            defaultValue={event?.signatory_name ?? ""}
            placeholder="Kosongkan untuk memakai penandatangan bawaan"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="signatory_title" className={labelClass}>
            Jabatan penandatangan
          </label>
          <input
            id="signatory_title"
            name="signatory_title"
            maxLength={120}
            defaultValue={event?.signatory_title ?? ""}
            placeholder="Contoh: Kepala SMK Karya Guna 2 Bekasi"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="template" className={labelClass}>
          Template sertifikat khusus event ini{" "}
          {event?.certificate_template_url ? "(sudah ada, unggah untuk mengganti)" : ""}
        </label>
        <input
          id="template"
          name="template"
          type="file"
          accept="image/png,image/jpeg,application/pdf"
          className="block w-full text-sm text-ink-700 file:mr-4 file:h-11 file:rounded-xl file:border-0 file:bg-pine-50 file:px-4 file:text-sm file:font-bold file:text-pine-800 hover:file:bg-pine-100"
        />
        <p className="mt-2 text-[13px] leading-relaxed text-ink-500">
          Bila kosong, sistem memakai template bawaan di Pengaturan, atau
          menggambar template standarnya sendiri. Siapkan template ukuran A4
          mendatar dengan ruang kosong di tengah untuk nama peserta.
        </p>
      </div>

      <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-ink-900">
        <input
          type="checkbox"
          name="registration_open"
          defaultChecked={event ? event.registration_open : true}
          className="h-5 w-5 rounded accent-[#006739]"
        />
        Pendaftaran dibuka
      </label>

      <div className="flex flex-wrap gap-3 border-t border-line pt-6">
        <button
          type="submit"
          className="flex h-12 items-center rounded-xl bg-pine-700 px-6 text-sm font-bold text-white transition-colors hover:bg-pine-800"
        >
          {event ? "Simpan perubahan" : "Buat event"}
        </button>
        <Link
          href="/admin/event"
          className="flex h-12 items-center rounded-xl px-5 text-sm font-bold text-ink-700 transition-colors hover:bg-white"
        >
          Batal
        </Link>
      </div>
    </form>
  );
}

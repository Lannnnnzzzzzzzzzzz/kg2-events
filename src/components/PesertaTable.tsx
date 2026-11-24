"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ErrorState, EmptyState } from "@/components/states";
import { formatDateShort } from "@/lib/format";
import { IconCheck, IconDownload, IconX } from "@/components/icons";

export interface PesertaRow {
  id: string;
  certificate_name: string;
  email: string;
  phone: string | null;
  institution: string | null;
  status: string;
  registered_at: string;
  hasCertificate: boolean;
}

export default function PesertaTable({
  eventId,
  rows,
}: {
  eventId: string;
  rows: PesertaRow[];
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    if (selected.size === rows.length) setSelected(new Set());
    else setSelected(new Set(rows.map((row) => row.id)));
  }

  async function applyStatus(status: "selesai" | "ditolak" | "terdaftar") {
    if (selected.size === 0) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/pendaftaran/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [...selected], status }),
      });
      const data = (await response.json()) as {
        error?: string;
        updated?: number;
        issued?: number;
      };
      if (!response.ok) {
        setError(data.error ?? "Perubahan status gagal. Coba lagi.");
      } else {
        setNotice(
          status === "selesai"
            ? `${data.updated ?? 0} peserta ditandai selesai dan ${data.issued ?? 0} sertifikat diterbitkan.`
            : `${data.updated ?? 0} peserta diperbarui statusnya.`,
        );
        setSelected(new Set());
        router.refresh();
      }
    } catch {
      setError("Tidak bisa menghubungi server. Periksa koneksimu lalu coba lagi.");
    }
    setBusy(false);
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        title="Belum ada peserta yang mendaftar"
        description="Begitu ada peserta yang mendaftar lewat halaman event, daftarnya tampil di sini untuk disetujui dan ditandai penyelesaiannya."
      />
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => applyStatus("selesai")}
          disabled={busy || selected.size === 0}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-pine-700 px-4 text-sm font-bold text-white transition-colors hover:bg-pine-800 disabled:cursor-not-allowed disabled:bg-pine-300"
        >
          <IconCheck className="h-5 w-5" />
          Tandai selesai dan terbitkan sertifikat ({selected.size})
        </button>
        <button
          type="button"
          onClick={() => applyStatus("terdaftar")}
          disabled={busy || selected.size === 0}
          className="inline-flex h-11 items-center rounded-xl bg-white px-4 text-sm font-bold text-ink-700 ring-1 ring-line transition-colors hover:bg-pine-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Kembalikan ke terdaftar
        </button>
        <button
          type="button"
          onClick={() => applyStatus("ditolak")}
          disabled={busy || selected.size === 0}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-red-800 ring-1 ring-red-200 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <IconX className="h-5 w-5" />
          Tolak
        </button>
        <a
          href={`/api/admin/event/${eventId}/peserta.csv`}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-pine-800 ring-1 ring-line transition-colors hover:bg-pine-50"
        >
          <IconDownload className="h-5 w-5" />
          Ekspor CSV
        </a>
      </div>

      {error ? (
        <div className="mt-4">
          <ErrorState message={error} />
        </div>
      ) : null}
      {notice ? (
        <p
          role="status"
          className="mt-4 rounded-xl border border-pine-200 bg-pine-50 px-4 py-3 text-sm font-semibold text-pine-900"
        >
          {notice}
        </p>
      ) : null}

      <div className="mt-5 overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-[13px] uppercase tracking-[0.04em] text-ink-500">
              <th scope="col" className="px-4 py-3.5">
                <input
                  type="checkbox"
                  aria-label="Pilih semua peserta"
                  checked={selected.size === rows.length && rows.length > 0}
                  onChange={toggleAll}
                  className="h-4.5 w-4.5 accent-[#006739]"
                />
              </th>
              <th scope="col" className="px-4 py-3.5 font-bold">Nama sertifikat</th>
              <th scope="col" className="px-4 py-3.5 font-bold">Kontak</th>
              <th scope="col" className="px-4 py-3.5 font-bold">Asal</th>
              <th scope="col" className="px-4 py-3.5 font-bold">Daftar</th>
              <th scope="col" className="px-4 py-3.5 font-bold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.id} className="align-top">
                <td className="px-4 py-3.5">
                  <input
                    type="checkbox"
                    aria-label={`Pilih ${row.certificate_name}`}
                    checked={selected.has(row.id)}
                    onChange={() => toggle(row.id)}
                    className="h-4.5 w-4.5 accent-[#006739]"
                  />
                </td>
                <td className="px-4 py-3.5 font-bold text-ink-950">
                  {row.certificate_name}
                </td>
                <td className="px-4 py-3.5 text-ink-700">
                  <p>{row.email}</p>
                  {row.phone ? <p className="tabular-nums">{row.phone}</p> : null}
                </td>
                <td className="px-4 py-3.5 text-ink-700">
                  {row.institution ?? ""}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-ink-700">
                  {formatDateShort(row.registered_at)}
                </td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center rounded-full bg-pine-100 px-3 py-1 text-xs font-bold text-pine-800">
                    {row.status}
                    {row.hasCertificate ? " · sertifikat terbit" : ""}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

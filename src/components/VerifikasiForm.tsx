"use client";

import { useState } from "react";
import Turnstile from "@/components/Turnstile";
import { ErrorState } from "@/components/states";
import { formatDateShort } from "@/lib/format";
import { IconAward, IconCheck, IconSearch } from "@/components/icons";

interface VerifyResult {
  found: boolean;
  certificate_number?: string;
  participant_name?: string;
  event_title?: string;
  issued_at?: string;
  revoked?: boolean;
}

export default function VerifikasiForm() {
  const [number, setNumber] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [checking, setChecking] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setChecking(true);
    try {
      const response = await fetch("/api/verifikasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number, turnstileToken: token }),
      });
      const data = (await response.json()) as VerifyResult & {
        error?: string;
      };
      if (!response.ok) {
        setError(data.error ?? "Pemeriksaan gagal. Coba lagi.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Tidak bisa menghubungi server. Periksa koneksimu lalu coba lagi.");
    }
    setChecking(false);
  }

  return (
    <div>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="certNumber"
            className="mb-2 block text-sm font-bold text-ink-950"
          >
            Nomor sertifikat
          </label>
          <div className="flex gap-2">
            <input
              id="certNumber"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              required
              maxLength={60}
              placeholder="Contoh: KG2-2026-XXXXXX"
              className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-white px-4 text-[15px] uppercase text-ink-950 placeholder:normal-case placeholder:text-ink-300 focus:border-pine-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={checking}
              className="flex h-12 shrink-0 items-center gap-2 rounded-xl bg-pine-700 px-5 text-sm font-bold text-white transition-colors hover:bg-pine-800 disabled:cursor-not-allowed disabled:bg-pine-300"
            >
              <IconSearch className="h-5 w-5" />
              {checking ? "Memeriksa..." : "Periksa"}
            </button>
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-500">
            Nomor tercetak di bagian bawah sertifikat. Kamu juga bisa memindai
            QR code di sertifikat untuk membuka halaman ini secara langsung.
          </p>
        </div>
        <Turnstile onToken={setToken} />
        {error ? <ErrorState message={error} /> : null}
      </form>

      {result ? (
        <div className="mt-6" role="status">
          {result.found ? (
            <div className="rounded-2xl border border-pine-200 bg-pine-50 px-5 py-5">
              <p className="flex items-center gap-2 text-base font-extrabold text-pine-900">
                <IconCheck className="h-5 w-5 text-pine-700" />
                Sertifikat ini terdaftar dan asli
              </p>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-bold text-ink-950">Nama peserta:</dt>
                  <dd className="text-ink-700">{result.participant_name}</dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-bold text-ink-950">Event:</dt>
                  <dd className="text-ink-700">{result.event_title}</dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-bold text-ink-950">Nomor:</dt>
                  <dd className="text-ink-700">{result.certificate_number}</dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-bold text-ink-950">Tanggal terbit:</dt>
                  <dd className="text-ink-700">
                    {result.issued_at ? formatDateShort(result.issued_at) : ""}
                  </dd>
                </div>
              </dl>
              {result.revoked ? (
                <p className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold leading-relaxed text-red-900">
                  <IconAward className="mt-0.5 h-5 w-5 shrink-0" />
                  Perhatian: sertifikat ini sudah dicabut oleh panitia dan
                  tidak berlaku lagi.
                </p>
              ) : null}
            </div>
          ) : (
            <div className="rounded-2xl border border-line bg-white px-5 py-5">
              <p className="text-base font-extrabold text-ink-950">
                Nomor tidak ditemukan
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-500">
                Nomor tersebut tidak ada di database sertifikat SMK Karya Guna
                2 Bekasi. Periksa kembali ketikanmu, atau sertifikat itu tidak
                diterbitkan oleh sistem ini.
              </p>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

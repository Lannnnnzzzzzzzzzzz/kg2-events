"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Turnstile from "@/components/Turnstile";
import { ErrorState } from "@/components/states";

export default function DaftarForm({
  eventId,
  defaultName,
}: {
  eventId: string;
  defaultName: string;
}) {
  const router = useRouter();
  const [certificateName, setCertificateName] = useState(defaultName);
  const [phone, setPhone] = useState("");
  const [institution, setInstitution] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/daftar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          certificateName,
          phone,
          institution,
          turnstileToken: token,
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Pendaftaran gagal dikirim. Coba lagi.");
        setSubmitting(false);
        return;
      }
      router.push("/dashboard?baru=1");
      router.refresh();
    } catch {
      setError("Tidak bisa menghubungi server. Periksa koneksimu lalu coba lagi.");
      setSubmitting(false);
    }
  }

  const inputClass =
    "h-12 w-full rounded-xl border border-line bg-white px-4 text-[15px] text-ink-950 placeholder:text-ink-300 transition-colors focus:border-pine-600 focus:outline-none";

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="certificateName"
          className="mb-2 block text-sm font-bold text-ink-950"
        >
          Nama untuk sertifikat
        </label>
        <input
          id="certificateName"
          value={certificateName}
          onChange={(e) => setCertificateName(e.target.value)}
          required
          minLength={3}
          maxLength={80}
          placeholder="Nama lengkap sesuai identitas"
          className={inputClass}
        />
        <p className="mt-2 text-[13px] leading-relaxed text-ink-500">
          Nama ini yang akan tercetak di sertifikat, bukan nama profil Google
          kamu. Periksa ejaannya baik-baik, karena nama dikunci setelah
          panitia menandai kamu menyelesaikan event.
        </p>
      </div>

      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-sm font-bold text-ink-950"
        >
          Nomor WhatsApp
        </label>
        <input
          id="phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
          inputMode="tel"
          maxLength={20}
          placeholder="08xxxxxxxxxx"
          className={inputClass}
        />
      </div>

      <div>
        <label
          htmlFor="institution"
          className="mb-2 block text-sm font-bold text-ink-950"
        >
          Asal sekolah, instansi, atau kelas
        </label>
        <input
          id="institution"
          value={institution}
          onChange={(e) => setInstitution(e.target.value)}
          required
          maxLength={120}
          placeholder="Contoh: SMK Karya Guna 2 Bekasi, kelas XI TKJ 1"
          className={inputClass}
        />
      </div>

      <Turnstile onToken={setToken} />

      {error ? <ErrorState message={error} /> : null}

      <button
        type="submit"
        disabled={submitting}
        className="flex h-12 w-full items-center justify-center rounded-xl bg-pine-700 px-6 text-sm font-bold text-white transition-colors hover:bg-pine-800 disabled:cursor-not-allowed disabled:bg-pine-300"
      >
        {submitting ? "Mengirim pendaftaran..." : "Kirim pendaftaran"}
      </button>
    </form>
  );
}

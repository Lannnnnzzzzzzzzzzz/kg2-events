import type { Metadata } from "next";
import { isSupabaseConfigured } from "@/lib/config";
import VerifikasiForm from "@/components/VerifikasiForm";
import { ConfigNotice } from "@/components/states";
import { IconShieldCheck } from "@/components/icons";

export const metadata: Metadata = { title: "Verifikasi Sertifikat" };

export default function VerifikasiPage() {
  return (
    <>
      {!isSupabaseConfigured() && <ConfigNotice />}
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-pine-700 text-gold-400">
          <IconShieldCheck className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-[-0.02em] text-ink-950">
          Verifikasi Sertifikat
        </h1>
        <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-ink-700">
          Halaman ini memeriksa nomor sertifikat langsung ke database SMK
          Karya Guna 2 Bekasi. Sertifikat hasil editan atau buatan sendiri
          tidak akan ditemukan di sini.
        </p>
        <div className="mt-8 rounded-2xl border border-line bg-white p-6 sm:p-8">
          <VerifikasiForm />
        </div>
      </div>
    </>
  );
}

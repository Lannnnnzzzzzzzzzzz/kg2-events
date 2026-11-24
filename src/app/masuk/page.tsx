import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/config";
import { getCurrentProfile } from "@/lib/auth";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { ConfigNotice } from "@/components/states";

export const metadata: Metadata = { title: "Masuk" };
export const dynamic = "force-dynamic";

export default async function MasukPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const nextPath =
    next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";

  if (isSupabaseConfigured()) {
    const profile = await getCurrentProfile();
    if (profile) redirect(nextPath);
  }

  return (
    <>
      {!isSupabaseConfigured() && <ConfigNotice />}
      <div className="mx-auto flex max-w-md px-4 py-14 sm:px-6">
        <div className="w-full rounded-2xl border border-line bg-white p-7 sm:p-9">
          <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-line bg-white p-1">
            <Image
              src="/logo-sekolah.jpg"
              alt="Logo SMK Karya Guna 2 Bekasi"
              width={56}
              height={56}
              className="h-full w-full object-contain"
            />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold tracking-[-0.01em] text-ink-950">
            Masuk ke Web Event
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">
            Satu akun untuk mendaftar event, memantau status, dan mengunduh
            sertifikatmu. Tidak ada password baru yang perlu diingat.
          </p>
          {error ? (
            <p
              role="alert"
              className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-900"
            >
              Proses masuk tadi tidak selesai. Silakan coba sekali lagi.
            </p>
          ) : null}
          <div className="mt-6">
            {isSupabaseConfigured() ? (
              <GoogleSignInButton next={nextPath} />
            ) : (
              <p className="rounded-xl bg-gold-100 px-4 py-3 text-sm leading-relaxed text-ink-900">
                Tombol masuk akan aktif setelah konfigurasi Supabase dan
                penyedia Google dipasang di server.
              </p>
            )}
          </div>
          <p className="mt-6 text-[13px] leading-relaxed text-ink-500">
            Dengan masuk, nama dan alamat email dari akun Google kamu dipakai
            untuk data pendaftaran. Nama yang tercetak di sertifikat kamu isi
            sendiri saat mendaftar event.
          </p>
        </div>
      </div>
    </>
  );
}

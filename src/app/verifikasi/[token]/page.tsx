import type { Metadata } from "next";
import Link from "next/link";
import { isServiceRoleConfigured } from "@/lib/config";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDateShort } from "@/lib/format";
import { ConfigNotice } from "@/components/states";
import { IconAlert, IconCheck, IconShieldCheck } from "@/components/icons";

export const metadata: Metadata = { title: "Verifikasi Sertifikat" };
export const dynamic = "force-dynamic";

interface VerifyRow {
  certificate_number: string;
  issued_at: string;
  revoked_at: string | null;
  registrations: {
    certificate_name: string;
    events: { title: string } | null;
  } | null;
}

export default async function VerifikasiTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  let row: VerifyRow | null = null;
  if (isServiceRoleConfigured()) {
    const admin = createAdminClient();
    const { data } = await admin
      .from("certificates")
      .select(
        "certificate_number, issued_at, revoked_at, registrations(certificate_name, events(title))",
      )
      .eq("verification_token", token)
      .maybeSingle();
    row = (data as unknown as VerifyRow | null) ?? null;
  }

  return (
    <>
      {!isServiceRoleConfigured() && <ConfigNotice />}
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-pine-700 text-gold-400">
          <IconShieldCheck className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-[-0.02em] text-ink-950">
          Verifikasi Sertifikat
        </h1>

        <div className="mt-8 rounded-2xl border border-line bg-white p-6 sm:p-8">
          {row ? (
            <div>
              <p className="flex items-center gap-2 text-lg font-extrabold text-pine-900">
                <IconCheck className="h-6 w-6 text-pine-700" />
                Sertifikat ini terdaftar dan asli
              </p>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-bold text-ink-950">Nama peserta:</dt>
                  <dd className="text-ink-700">
                    {row.registrations?.certificate_name ?? ""}
                  </dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-bold text-ink-950">Event:</dt>
                  <dd className="text-ink-700">
                    {row.registrations?.events?.title ?? ""}
                  </dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-bold text-ink-950">Nomor:</dt>
                  <dd className="text-ink-700">{row.certificate_number}</dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-bold text-ink-950">Tanggal terbit:</dt>
                  <dd className="text-ink-700">
                    {formatDateShort(row.issued_at)}
                  </dd>
                </div>
              </dl>
              {row.revoked_at ? (
                <p className="mt-5 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold leading-relaxed text-red-900">
                  <IconAlert className="mt-0.5 h-5 w-5 shrink-0" />
                  Perhatian: sertifikat ini sudah dicabut oleh panitia dan
                  tidak berlaku lagi.
                </p>
              ) : null}
            </div>
          ) : (
            <div>
              <p className="text-lg font-extrabold text-ink-950">
                Sertifikat tidak ditemukan
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">
                Tautan ini tidak cocok dengan sertifikat mana pun di database
                SMK Karya Guna 2 Bekasi. Bila kamu menerima sertifikat ini
                dari seseorang, mintalah nomor sertifikatnya lalu periksa
                manual.
              </p>
              <Link
                href="/verifikasi"
                className="mt-5 inline-flex h-11 items-center rounded-xl bg-pine-700 px-5 text-sm font-bold text-white transition-colors hover:bg-pine-800"
              >
                Periksa nomor sertifikat
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

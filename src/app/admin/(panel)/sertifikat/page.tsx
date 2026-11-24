import type { Metadata } from "next";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Certificate } from "@/lib/types";
import { formatDateShort } from "@/lib/format";
import { EmptyState } from "@/components/states";
import SertifikatActions from "@/components/SertifikatActions";
import { IconDownload } from "@/components/icons";

export const metadata: Metadata = { title: "Kelola Sertifikat" };
export const dynamic = "force-dynamic";

interface CertRow extends Certificate {
  participantName: string;
  eventTitle: string;
}

export default async function AdminSertifikatPage() {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("certificates")
    .select(
      "*, registrations(certificate_name, events(title))",
    )
    .order("issued_at", { ascending: false })
    .limit(200);

  const rows: CertRow[] = ((data as unknown[]) ?? []).map((raw) => {
    const item = raw as Certificate & {
      registrations: {
        certificate_name: string;
        events: { title: string } | null;
      } | null;
    };
    return {
      ...item,
      participantName: item.registrations?.certificate_name ?? "",
      eventTitle: item.registrations?.events?.title ?? "",
    };
  });

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-[-0.01em] text-ink-950 sm:text-3xl">
        Kelola Sertifikat
      </h1>
      <p className="mt-1 max-w-[65ch] text-sm leading-relaxed text-ink-500">
        Semua sertifikat yang pernah diterbitkan sistem. Sertifikat yang
        dicabut akan dinyatakan tidak berlaku di halaman verifikasi.
      </p>

      <div className="mt-7">
        {rows.length === 0 ? (
          <EmptyState
            title="Belum ada sertifikat yang terbit"
            description="Sertifikat terbit saat kamu menandai peserta sebagai selesai dari halaman peserta event."
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-[13px] uppercase tracking-[0.04em] text-ink-500">
                  <th scope="col" className="px-5 py-3.5 font-bold">Nomor</th>
                  <th scope="col" className="px-5 py-3.5 font-bold">Peserta</th>
                  <th scope="col" className="px-5 py-3.5 font-bold">Event</th>
                  <th scope="col" className="px-5 py-3.5 font-bold">Terbit</th>
                  <th scope="col" className="px-5 py-3.5 font-bold">Status</th>
                  <th scope="col" className="px-5 py-3.5 font-bold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((row) => (
                  <tr key={row.id} className="align-top">
                    <td className="whitespace-nowrap px-5 py-4 font-semibold tabular-nums text-ink-950">
                      {row.certificate_number}
                    </td>
                    <td className="px-5 py-4 font-bold text-ink-950">
                      {row.participantName}
                    </td>
                    <td className="px-5 py-4 text-ink-700">{row.eventTitle}</td>
                    <td className="whitespace-nowrap px-5 py-4 tabular-nums text-ink-700">
                      {formatDateShort(row.issued_at)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                          row.revoked_at
                            ? "bg-red-50 text-red-800"
                            : "bg-gold-400 text-pine-950"
                        }`}
                      >
                        {row.revoked_at ? "Dicabut" : "Berlaku"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-start gap-2">
                        {!row.revoked_at ? (
                          <a
                            href={`/api/sertifikat/${row.id}`}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-pine-50 px-3 text-[13px] font-bold text-pine-800 transition-colors hover:bg-pine-100"
                          >
                            <IconDownload className="h-4 w-4" />
                            PDF
                          </a>
                        ) : null}
                        <SertifikatActions
                          certificateId={row.id}
                          registrationId={row.registration_id}
                          revoked={Boolean(row.revoked_at)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

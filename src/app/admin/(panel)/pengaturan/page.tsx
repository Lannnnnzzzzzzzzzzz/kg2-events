import type { Metadata } from "next";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Settings } from "@/lib/types";
import { saveSettings } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Pengaturan" };
export const dynamic = "force-dynamic";

export default async function PengaturanPage({
  searchParams,
}: {
  searchParams: Promise<{ tersimpan?: string }>;
}) {
  const { tersimpan } = await searchParams;
  const supabase = createAdminClient();

  const { data: settings } = await supabase
    .from("settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  const s = settings as Settings | null;

  const inputClass =
    "h-12 w-full rounded-xl border border-line bg-white px-4 text-[15px] text-ink-950 placeholder:text-ink-300 focus:border-pine-600 focus:outline-none";
  const labelClass = "mb-2 block text-sm font-bold text-ink-950";

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-[-0.01em] text-ink-950 sm:text-3xl">
        Pengaturan
      </h1>
      <p className="mt-1 max-w-[65ch] text-sm leading-relaxed text-ink-500">
        Template dan penandatangan bawaan dipakai untuk event yang tidak
        memiliki pengaturan khususnya sendiri.
      </p>

      {tersimpan ? (
        <p
          role="status"
          className="mt-5 rounded-xl border border-pine-200 bg-pine-50 px-4 py-3 text-sm font-semibold text-pine-900"
        >
          Pengaturan tersimpan.
        </p>
      ) : null}

      <form
        action={saveSettings}
        className="mt-7 space-y-6 rounded-2xl border border-line bg-white p-6 sm:p-8"
      >
        <input
          type="hidden"
          name="current_template_url"
          value={s?.default_template_url ?? ""}
        />
        <input
          type="hidden"
          name="current_signature_url"
          value={s?.signature_url ?? ""}
        />
        <div>
          <label htmlFor="template" className={labelClass}>
            Template sertifikat bawaan{" "}
            {s?.default_template_url ? "(sudah ada, unggah untuk mengganti)" : ""}
          </label>
          <input
            id="template"
            name="template"
            type="file"
            accept="image/png,image/jpeg,application/pdf"
            className="block w-full text-sm text-ink-700 file:mr-4 file:h-11 file:rounded-xl file:border-0 file:bg-pine-50 file:px-4 file:text-sm file:font-bold file:text-pine-800 hover:file:bg-pine-100"
          />
          <p className="mt-2 text-[13px] leading-relaxed text-ink-500">
            Ukuran A4 mendatar. Sisakan ruang kosong di tengah untuk nama
            peserta, judul event di bawahnya, serta sudut kiri bawah untuk
            nomor dan kanan bawah untuk QR code. Bila tidak diunggah, sistem
            menggambar template standarnya sendiri.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="signatory_name" className={labelClass}>
              Nama penandatangan bawaan
            </label>
            <input
              id="signatory_name"
              name="signatory_name"
              maxLength={120}
              defaultValue={s?.default_signatory_name ?? ""}
              placeholder="Contoh: Yunie Purwiasih, M.Pd"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="signatory_title" className={labelClass}>
              Jabatan penandatangan bawaan
            </label>
            <input
              id="signatory_title"
              name="signatory_title"
              maxLength={120}
              defaultValue={s?.default_signatory_title ?? ""}
              placeholder="Contoh: Kepala SMK Karya Guna 2 Bekasi"
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label htmlFor="signature" className={labelClass}>
            Gambar tanda tangan (PNG latar transparan paling bagus){" "}
            {s?.signature_url ? "(sudah ada, unggah untuk mengganti)" : ""}
          </label>
          <input
            id="signature"
            name="signature"
            type="file"
            accept="image/png,image/jpeg"
            className="block w-full text-sm text-ink-700 file:mr-4 file:h-11 file:rounded-xl file:border-0 file:bg-pine-50 file:px-4 file:text-sm file:font-bold file:text-pine-800 hover:file:bg-pine-100"
          />
        </div>
        <button
          type="submit"
          className="flex h-12 items-center rounded-xl bg-pine-700 px-6 text-sm font-bold text-white transition-colors hover:bg-pine-800"
        >
          Simpan pengaturan
        </button>
      </form>

      <h2 className="mt-10 text-lg font-extrabold text-ink-950">
        Akses admin
      </h2>
      <p className="mt-1 max-w-[65ch] text-sm leading-relaxed text-ink-500">
        Panel ini hanya bisa dibuka dengan username dan kata sandi admin
        yang dipasang di env server (ADMIN_USERNAME, ADMIN_PASSWORD_HASH,
        ADMIN_SESSION_SECRET). Semua akun yang masuk dengan Google otomatis
        berstatus peserta dan tidak punya jalan menjadi admin dari dalam
        aplikasi.
      </p>
    </div>
  );
}

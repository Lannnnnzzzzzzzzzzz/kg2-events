import type { ReactNode } from "react";
import { IconAlert, IconInbox } from "@/components/icons";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-pine-200 bg-white px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-pine-50 text-pine-700">
        <IconInbox className="h-6 w-6" />
      </span>
      <p className="mt-4 text-base font-bold text-ink-900">{title}</p>
      <p className="mt-1.5 max-w-[52ch] text-sm leading-relaxed text-ink-500">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900"
    >
      <IconAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
      <p className="leading-relaxed">{message}</p>
    </div>
  );
}

export function ConfigNotice() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-gold-500/50 bg-gold-100 px-5 py-4 text-sm text-ink-900"
      >
        <IconAlert className="mt-0.5 h-5 w-5 shrink-0 text-pine-800" />
        <p className="leading-relaxed">
          <strong className="font-bold">Konfigurasi belum lengkap.</strong>{" "}
          Kunci Supabase belum dipasang di server, jadi data event belum bisa
          ditampilkan. Isi file .env.local mengikuti .env.example, jalankan
          supabase/schema.sql, lalu muat ulang halaman ini.
        </p>
      </div>
    </div>
  );
}

import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/config";
import { requireAdminSession } from "@/lib/admin-auth";
import { ConfigNotice, EmptyState } from "@/components/states";
import AdminLogoutButton from "@/components/AdminLogoutButton";
import {
  IconAward,
  IconCalendar,
  IconLayout,
  IconSliders,
} from "@/components/icons";

const NAV = [
  { href: "/admin", label: "Ringkasan", Icon: IconLayout },
  { href: "/admin/event", label: "Event", Icon: IconCalendar },
  { href: "/admin/sertifikat", label: "Sertifikat", Icon: IconAward },
  { href: "/admin/pengaturan", label: "Pengaturan", Icon: IconSliders },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <>
        <ConfigNotice />
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <EmptyState
            title="Dashboard admin belum bisa dibuka"
            description="Konfigurasi server belum lengkap. Setelah kunci Supabase dipasang, halaman ini berisi pengelolaan event, peserta, dan sertifikat."
          />
        </div>
      </>
    );
  }

  const session = await requireAdminSession();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-8 lg:flex-row">
        <aside className="shrink-0 lg:w-60">
          <p className="text-sm font-bold text-ink-950">Panel Panitia</p>
          <p className="mt-0.5 text-[13px] text-ink-500">
            Admin: {session.username}
          </p>
          <nav
            aria-label="Menu admin"
            className="mt-5 flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible"
          >
            {NAV.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex h-11 shrink-0 items-center gap-2.5 rounded-xl px-3.5 text-sm font-bold text-ink-700 transition-colors hover:bg-white hover:text-pine-800"
              >
                <Icon className="h-5 w-5 text-pine-700" />
                {label}
              </Link>
            ))}
          </nav>
          <AdminLogoutButton />
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

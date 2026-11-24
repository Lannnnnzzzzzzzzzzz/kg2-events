import Image from "next/image";
import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/config";
import { getCurrentProfile } from "@/lib/auth";
import MobileNav, { type NavLinkItem } from "@/components/MobileNav";
import SignOutButton from "@/components/SignOutButton";

export default async function Header() {
  const profile = isSupabaseConfigured() ? await getCurrentProfile() : null;

  const links: NavLinkItem[] = [
    { href: "/", label: "Event" },
    { href: "/verifikasi", label: "Verifikasi Sertifikat" },
    ...(profile
      ? [{ href: "/dashboard", label: "Dashboard Saya" }]
      : []),
  ];

  return (
    <header className="relative sticky top-0 z-40 bg-white">
      <div className="h-1 bg-gold-400" aria-hidden />
      <div className="border-b border-line">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-0.5">
              <Image
                src="/logo-sekolah.jpg"
                alt="Logo SMK Karya Guna 2 Bekasi"
                width={44}
                height={44}
                className="h-full w-full object-contain"
              />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-[15px] font-extrabold tracking-[-0.01em] text-pine-950">
                SMK Karya Guna 2 Bekasi
              </span>
              <span className="block text-[13px] font-medium text-ink-500">
                Event dan Sertifikat Elektronik
              </span>
            </span>
          </Link>

          <nav
            aria-label="Menu utama"
            className="hidden items-center gap-1 md:flex"
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex h-11 items-center rounded-xl px-3 text-sm font-semibold text-ink-700 transition-colors hover:bg-pine-50 hover:text-pine-800"
              >
                {link.label}
              </Link>
            ))}
            {profile ? (
              <SignOutButton />
            ) : (
              <Link
                href="/masuk"
                className="ml-2 flex h-11 items-center rounded-xl bg-pine-700 px-5 text-sm font-bold text-white transition-colors hover:bg-pine-800"
              >
                Masuk
              </Link>
            )}
          </nav>

          <MobileNav
            links={[
              ...links,
              ...(profile ? [] : [{ href: "/masuk", label: "Masuk" }]),
            ]}
          />
        </div>
      </div>
    </header>
  );
}

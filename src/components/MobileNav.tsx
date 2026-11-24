"use client";

import { useState } from "react";
import Link from "next/link";
import { IconMenu, IconX } from "@/components/icons";

export interface NavLinkItem {
  href: string;
  label: string;
}

export default function MobileNav({ links }: { links: NavLinkItem[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? "Tutup menu" : "Buka menu"}
        className="flex h-11 w-11 items-center justify-center rounded-xl text-pine-900 transition-colors hover:bg-pine-50"
      >
        {open ? <IconX className="h-6 w-6" /> : <IconMenu className="h-6 w-6" />}
      </button>
      {open && (
        <nav
          aria-label="Menu utama"
          className="absolute inset-x-0 top-full border-b border-line bg-white px-4 pb-4 pt-2 shadow-[0_18px_30px_-18px_rgba(6,43,25,0.35)]"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-3 text-base font-semibold text-ink-900 transition-colors hover:bg-pine-50"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}

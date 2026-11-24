"use client";

import { useRouter } from "next/navigation";
import { IconLogOut } from "@/components/icons";

export default function AdminLogoutButton() {
  const router = useRouter();

  async function onLogout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => null);
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={onLogout}
      className="mt-3 flex h-11 w-full items-center gap-2.5 rounded-xl px-3.5 text-sm font-bold text-ink-700 transition-colors hover:bg-white hover:text-red-700"
    >
      <IconLogOut className="h-5 w-5" />
      Keluar Admin
    </button>
  );
}

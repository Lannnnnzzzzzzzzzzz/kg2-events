"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { IconLogOut } from "@/components/icons";

export default function SignOutButton() {
  const router = useRouter();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={signOut}
      className="inline-flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-ink-700 transition-colors hover:bg-pine-50 hover:text-pine-800"
    >
      <IconLogOut className="h-5 w-5" />
      Keluar
    </button>
  );
}

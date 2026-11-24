"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { IconGoogle } from "@/components/icons";
import { ErrorState } from "@/components/states";

export default function GoogleSignInButton({ next }: { next: string }) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function signIn() {
    setError(null);
    setLoading(true);
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (oauthError) {
      setError(
        "Login Google belum bisa dimulai. Penyedia Google mungkin belum diaktifkan di server. Coba lagi nanti.",
      );
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={signIn}
        disabled={loading}
        className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-line bg-white px-6 text-sm font-bold text-ink-950 transition-colors hover:bg-pine-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <IconGoogle className="h-5 w-5" />
        {loading ? "Menghubungkan ke Google..." : "Masuk dengan Google"}
      </button>
      {error ? <ErrorState message={error} /> : null}
    </div>
  );
}

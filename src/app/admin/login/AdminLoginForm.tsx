"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok) {
        setError(data?.error ?? "Login gagal. Coba lagi.");
        setBusy(false);
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Tidak bisa menghubungi server. Coba lagi.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      <div>
        <label
          htmlFor="admin-username"
          className="block text-sm font-bold text-ink-950"
        >
          Username admin
        </label>
        <input
          id="admin-username"
          name="username"
          type="text"
          autoComplete="username"
          required
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          className="mt-1.5 h-12 w-full rounded-xl border border-line bg-white px-3.5 text-[15px] text-ink-950 outline-none transition-colors focus:border-pine-600"
        />
      </div>
      <div>
        <label
          htmlFor="admin-password"
          className="block text-sm font-bold text-ink-950"
        >
          Kata sandi
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1.5 h-12 w-full rounded-xl border border-line bg-white px-3.5 text-[15px] text-ink-950 outline-none transition-colors focus:border-pine-600"
        />
      </div>
      {error ? (
        <p role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={busy}
        className="flex h-12 w-full items-center justify-center rounded-xl bg-pine-700 text-[15px] font-bold text-white transition-colors hover:bg-pine-800 disabled:opacity-60"
      >
        {busy ? "Memeriksa..." : "Masuk Panel Admin"}
      </button>
    </form>
  );
}

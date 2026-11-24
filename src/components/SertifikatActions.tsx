"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SertifikatActions({
  certificateId,
  registrationId,
  revoked,
}: {
  certificateId: string;
  registrationId: string;
  revoked: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function act(action: "cabut" | "terbitkan") {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/sertifikat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, certificateId, registrationId }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Tindakan gagal. Coba lagi.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Tidak bisa menghubungi server.");
    }
    setBusy(false);
  }

  return (
    <span className="inline-flex flex-col gap-1">
      <span className="inline-flex gap-2">
        {revoked ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => act("terbitkan")}
            className="inline-flex h-9 items-center rounded-lg bg-pine-700 px-3 text-[13px] font-bold text-white transition-colors hover:bg-pine-800 disabled:opacity-50"
          >
            Terbitkan ulang
          </button>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => act("cabut")}
            className="inline-flex h-9 items-center rounded-lg bg-red-50 px-3 text-[13px] font-bold text-red-800 transition-colors hover:bg-red-100 disabled:opacity-50"
          >
            Cabut
          </button>
        )}
      </span>
      {error ? (
        <span role="alert" className="text-xs font-semibold text-red-800">
          {error}
        </span>
      ) : null}
    </span>
  );
}

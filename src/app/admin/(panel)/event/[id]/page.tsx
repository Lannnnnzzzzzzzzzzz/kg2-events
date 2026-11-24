import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import type { SchoolEvent } from "@/lib/types";
import EventForm from "@/app/admin/(panel)/event/EventForm";

export const metadata: Metadata = { title: "Ubah Event" };
export const dynamic = "force-dynamic";

export default async function UbahEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .single();
  if (!data) notFound();

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-[-0.01em] text-ink-950 sm:text-3xl">
        Ubah Event
      </h1>
      <p className="mt-1 text-sm text-ink-500">
        Perubahan langsung berlaku di halaman utama setelah disimpan.
      </p>
      <div className="mt-7 rounded-2xl border border-line bg-white p-6 sm:p-8">
        <EventForm event={data as SchoolEvent} />
      </div>
    </div>
  );
}

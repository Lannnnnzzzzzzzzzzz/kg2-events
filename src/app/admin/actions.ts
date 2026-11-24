"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminSession } from "@/lib/admin-auth";
import { fromJakartaInputValue } from "@/lib/datetime";

const ALLOWED_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

async function uploadToBucket(
  bucket: string,
  file: File,
  prefix: string,
): Promise<string> {
  const admin = createAdminClient();
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED_IMAGE_EXTENSIONS.includes(ext)) {
    throw new Error("Berkas harus berupa gambar JPG, PNG, atau WebP.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Ukuran berkas maksimal 5 MB.");
  }
  const path = `${prefix}-${Date.now()}.${ext}`;
  const { error } = await admin.storage.from(bucket).upload(path, file, {
    contentType: file.type || undefined,
    upsert: true,
  });
  if (error) throw new Error(`Unggahan ke ${bucket} gagal.`);
  const { data } = admin.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

export async function saveEvent(formData: FormData) {
  await requireAdminSession();
  const supabase = createAdminClient();

  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const startsRaw = String(formData.get("starts_at") ?? "");
  const endsRaw = String(formData.get("ends_at") ?? "");
  const quotaRaw = String(formData.get("quota") ?? "").trim();
  const registrationOpen = formData.get("registration_open") === "on";
  const signatoryName = String(formData.get("signatory_name") ?? "").trim();
  const signatoryTitle = String(formData.get("signatory_title") ?? "").trim();

  if (!title || !startsRaw || !endsRaw) {
    throw new Error("Judul, waktu mulai, dan waktu selesai wajib diisi.");
  }

  let posterUrl = String(formData.get("current_poster_url") ?? "") || null;
  const poster = formData.get("poster");
  if (poster instanceof File && poster.size > 0) {
    posterUrl = await uploadToBucket("posters", poster, "poster");
  }

  let templateUrl =
    String(formData.get("current_template_url") ?? "") || null;
  const template = formData.get("template");
  if (template instanceof File && template.size > 0) {
    templateUrl = await uploadToBucket("assets", template, "template");
  }

  const payload = {
    title,
    description: description || null,
    location: location || null,
    starts_at: fromJakartaInputValue(startsRaw),
    ends_at: fromJakartaInputValue(endsRaw),
    quota: quotaRaw ? Number.parseInt(quotaRaw, 10) : null,
    registration_open: registrationOpen,
    poster_url: posterUrl,
    certificate_template_url: templateUrl,
    signatory_name: signatoryName || null,
    signatory_title: signatoryTitle || null,
    updated_at: new Date().toISOString(),
  };

  if (id) {
    const { error } = await supabase
      .from("events")
      .update(payload)
      .eq("id", id);
    if (error) throw new Error("Perubahan event gagal disimpan.");
  } else {
    const { error } = await supabase
      .from("events")
      .insert({ ...payload, created_by: null });
    if (error) throw new Error("Event baru gagal disimpan.");
  }

  revalidatePath("/");
  revalidatePath("/admin/event");
  redirect("/admin/event");
}

export async function deleteEvent(formData: FormData) {
  await requireAdminSession();
  const supabase = createAdminClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await supabase.from("events").delete().eq("id", id);
  revalidatePath("/");
  revalidatePath("/admin/event");
  redirect("/admin/event");
}

export async function saveSettings(formData: FormData) {
  await requireAdminSession();
  const supabase = createAdminClient();

  let templateUrl =
    String(formData.get("current_template_url") ?? "") || null;
  const template = formData.get("template");
  if (template instanceof File && template.size > 0) {
    templateUrl = await uploadToBucket("assets", template, "template-utama");
  }

  let signatureUrl =
    String(formData.get("current_signature_url") ?? "") || null;
  const signature = formData.get("signature");
  if (signature instanceof File && signature.size > 0) {
    signatureUrl = await uploadToBucket("assets", signature, "tanda-tangan");
  }

  const { error } = await supabase
    .from("settings")
    .update({
      default_template_url: templateUrl,
      default_signatory_name:
        String(formData.get("signatory_name") ?? "").trim() || null,
      default_signatory_title:
        String(formData.get("signatory_title") ?? "").trim() || null,
      signature_url: signatureUrl,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);
  if (error) throw new Error("Pengaturan gagal disimpan.");

  revalidatePath("/admin/pengaturan");
  redirect("/admin/pengaturan?tersimpan=1");
}


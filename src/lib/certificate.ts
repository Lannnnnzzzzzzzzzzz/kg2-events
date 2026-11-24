import { randomBytes } from "node:crypto";
import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import QRCode from "qrcode";
import { createAdminClient } from "@/lib/supabase/admin";
import { siteUrl } from "@/lib/config";
import { sendCertificateEmail } from "@/lib/email";
import type { Certificate, Registration, SchoolEvent, Settings } from "@/lib/types";

const PINE = rgb(0 / 255, 103 / 255, 57 / 255);
const PINE_DARK = rgb(6 / 255, 43 / 255, 25 / 255);
const GOLD = rgb(255 / 255, 198 / 255, 0 / 255);
const INK = rgb(28 / 255, 47 / 255, 36 / 255);
const INK_SOFT = rgb(51 / 255, 71 / 255, 58 / 255);
const WHITE = rgb(1, 1, 1);

const NUMBER_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function randomCode(length: number): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += NUMBER_ALPHABET[bytes[i] % NUMBER_ALPHABET.length];
  }
  return out;
}

function fitFontSize(
  font: PDFFont,
  text: string,
  startSize: number,
  maxWidth: number,
): number {
  let size = startSize;
  while (size > 14 && font.widthOfTextAtSize(text, size) > maxWidth) {
    size -= 2;
  }
  return size;
}

function centered(
  page: ReturnType<PDFDocument["addPage"]>,
  font: PDFFont,
  text: string,
  y: number,
  size: number,
  color = INK,
) {
  const width = page.getWidth();
  const textWidth = font.widthOfTextAtSize(text, size);
  page.drawText(text, { x: (width - textWidth) / 2, y, size, font, color });
}

async function fetchBytes(url: string): Promise<Uint8Array | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    return new Uint8Array(await response.arrayBuffer());
  } catch {
    return null;
  }
}

interface CertContext {
  registration: Registration;
  event: SchoolEvent;
  settings: Settings | null;
  participantEmail: string | null;
}

export async function buildPdf(
  ctx: CertContext,
  certificate: Certificate,
): Promise<Uint8Array> {
  const { registration, event, settings } = ctx;
  const verifyUrl = `${siteUrl()}/verifikasi/${certificate.verification_token}`;
  const qrBuffer = await QRCode.toBuffer(verifyUrl, {
    type: "png",
    width: 260,
    margin: 1,
    color: { dark: "#062b19", light: "#ffffff" },
  });

  const templateUrl =
    event.certificate_template_url ?? settings?.default_template_url ?? null;
  const signatoryName =
    event.signatory_name ?? settings?.default_signatory_name ?? null;
  const signatoryTitle =
    event.signatory_title ?? settings?.default_signatory_title ?? null;

  let doc: PDFDocument;
  let usingTemplate = false;

  if (templateUrl) {
    const bytes = await fetchBytes(templateUrl);
    if (bytes) {
      if (templateUrl.toLowerCase().includes(".pdf")) {
        doc = await PDFDocument.load(bytes);
        usingTemplate = true;
      } else {
        doc = await PDFDocument.create();
        const page = doc.addPage([841.89, 595.28]);
        const isPng = templateUrl.toLowerCase().includes(".png");
        const image = isPng
          ? await doc.embedPng(bytes)
          : await doc.embedJpg(bytes);
        page.drawImage(image, {
          x: 0,
          y: 0,
          width: page.getWidth(),
          height: page.getHeight(),
        });
        usingTemplate = true;
      }
    } else {
      doc = await PDFDocument.create();
      doc.addPage([841.89, 595.28]);
    }
  } else {
    doc = await PDFDocument.create();
    doc.addPage([841.89, 595.28]);
  }

  const page = doc.getPage(0);
  const { width, height } = page.getSize();
  const helvetica = await doc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const timesBold = await doc.embedFont(StandardFonts.TimesRomanBold);
  const qrImage = await doc.embedPng(qrBuffer);

  const eventDate = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(event.ends_at));

  if (!usingTemplate) {
    // Template bawaan yang digambar sistem: bingkai hijau ganda dengan
    // garis kuning, kop sekolah, dan blok tanda tangan.
    page.drawRectangle({ x: 0, y: 0, width, height, color: WHITE });
    page.drawRectangle({
      x: 24,
      y: 24,
      width: width - 48,
      height: height - 48,
      borderColor: PINE,
      borderWidth: 3,
    });
    page.drawRectangle({
      x: 34,
      y: 34,
      width: width - 68,
      height: height - 68,
      borderColor: GOLD,
      borderWidth: 1.2,
    });

    centered(page, helveticaBold, "SMK KARYA GUNA 2 BEKASI", height - 108, 17, PINE);
    centered(page, timesBold, "SERTIFIKAT", height - 158, 40, PINE_DARK);
    centered(
      page,
      helvetica,
      `Nomor: ${certificate.certificate_number}`,
      height - 182,
      11,
      INK_SOFT,
    );
    centered(page, helvetica, "Diberikan kepada", height - 226, 13, INK_SOFT);

    const nameSize = fitFontSize(timesBold, registration.certificate_name, 38, width - 180);
    centered(page, timesBold, registration.certificate_name, height - 272, nameSize, PINE_DARK);
    page.drawLine({
      start: { x: width / 2 - 210, y: height - 284 },
      end: { x: width / 2 + 210, y: height - 284 },
      thickness: 1.4,
      color: GOLD,
    });

    centered(
      page,
      helvetica,
      "atas partisipasinya sebagai Peserta dalam event",
      height - 316,
      12.5,
      INK_SOFT,
    );
    const eventSize = fitFontSize(helveticaBold, event.title, 19, width - 180);
    centered(page, helveticaBold, event.title, height - 344, eventSize, INK);
    centered(
      page,
      helvetica,
      `yang diselenggarakan pada ${eventDate} di SMK Karya Guna 2 Bekasi.`,
      height - 370,
      12,
      INK_SOFT,
    );

    // QR verifikasi di kiri bawah.
    page.drawImage(qrImage, { x: 56, y: 52, width: 74, height: 74 });
    page.drawText("Pindai untuk verifikasi", {
      x: 56,
      y: 40,
      size: 8.5,
      font: helvetica,
      color: INK_SOFT,
    });

    // Blok tanda tangan di kanan bawah.
    if (signatoryName) {
      const blockX = width - 300;
      page.drawText(`Bekasi, ${eventDate}`, {
        x: blockX,
        y: 168,
        size: 11.5,
        font: helvetica,
        color: INK,
      });
      if (signatoryTitle) {
        page.drawText(signatoryTitle, {
          x: blockX,
          y: 150,
          size: 11.5,
          font: helvetica,
          color: INK,
        });
      }
      if (settings?.signature_url) {
        const sigBytes = await fetchBytes(settings.signature_url);
        if (sigBytes) {
          const isPng = settings.signature_url.toLowerCase().includes(".png");
          const sig = isPng
            ? await doc.embedPng(sigBytes)
            : await doc.embedJpg(sigBytes);
          const scale = 40 / sig.height;
          page.drawImage(sig, {
            x: blockX,
            y: 96,
            width: sig.width * scale,
            height: 40,
          });
        }
      }
      page.drawText(signatoryName, {
        x: blockX,
        y: 74,
        size: 12.5,
        font: helveticaBold,
        color: INK,
      });
      page.drawLine({
        start: { x: blockX, y: 68 },
        end: {
          x: blockX + Math.max(120, helveticaBold.widthOfTextAtSize(signatoryName, 12.5)),
          y: 68,
        },
        thickness: 0.8,
        color: INK_SOFT,
      });
    }
  } else {
    // Template dari panitia: tulis nama dan data di posisi baku di atasnya.
    const nameSize = fitFontSize(timesBold, registration.certificate_name, 36, width - 160);
    centered(page, timesBold, registration.certificate_name, height * 0.47, nameSize, PINE_DARK);
    const eventSize = fitFontSize(helvetica, event.title, 15, width - 200);
    centered(page, helvetica, event.title, height * 0.47 - nameSize - 16, eventSize, INK);
    page.drawText(certificate.certificate_number, {
      x: 44,
      y: 36,
      size: 9.5,
      font: helvetica,
      color: INK_SOFT,
    });
    page.drawImage(qrImage, {
      x: width - 108,
      y: 30,
      width: 62,
      height: 62,
    });
  }

  return doc.save();
}

// Menerbitkan sertifikat untuk satu pendaftaran. Aman dipanggil berulang:
// pendaftaran yang sudah punya sertifikat aktif akan menerima file yang sama.
export async function issueCertificate(
  registrationId: string,
): Promise<Certificate> {
  const admin = createAdminClient();

  const { data: registration, error: regError } = await admin
    .from("registrations")
    .select("*")
    .eq("id", registrationId)
    .single();
  if (regError || !registration) {
    throw new Error("Pendaftaran tidak ditemukan.");
  }
  const reg = registration as Registration;

  const [{ data: event }, { data: settings }, { data: profile }] =
    await Promise.all([
      admin.from("events").select("*").eq("id", reg.event_id).single(),
      admin.from("settings").select("*").eq("id", 1).maybeSingle(),
      admin
        .from("profiles")
        .select("email")
        .eq("id", reg.user_id)
        .maybeSingle(),
    ]);
  if (!event) throw new Error("Event tidak ditemukan.");
  const schoolEvent = event as SchoolEvent;

  const { data: existing } = await admin
    .from("certificates")
    .select("*")
    .eq("registration_id", registrationId)
    .maybeSingle();

  let certificate = existing as Certificate | null;
  const needsGeneration = !certificate || certificate.revoked_at !== null;

  if (!certificate) {
    const year = new Date(schoolEvent.ends_at).getFullYear();
    const { data: created, error: insertError } = await admin
      .from("certificates")
      .insert({
        registration_id: registrationId,
        certificate_number: `KG2-${year}-${randomCode(6)}`,
        verification_token: randomBytes(24).toString("hex"),
      })
      .select("*")
      .single();
    if (insertError || !created) {
      throw new Error("Sertifikat gagal dibuat di database.");
    }
    certificate = created as Certificate;
  }

  if (needsGeneration) {
    const pdfBytes = await buildPdf(
      {
        registration: reg,
        event: schoolEvent,
        settings: (settings as Settings | null) ?? null,
        participantEmail: profile?.email ?? null,
      },
      certificate,
    );
    const path = `${certificate.id}.pdf`;
    const { error: uploadError } = await admin.storage
      .from("certificates")
      .upload(path, pdfBytes, {
        contentType: "application/pdf",
        upsert: true,
      });
    if (uploadError) {
      throw new Error("File sertifikat gagal disimpan ke storage.");
    }
    const { data: updated } = await admin
      .from("certificates")
      .update({ pdf_path: path, revoked_at: null, issued_at: new Date().toISOString() })
      .eq("id", certificate.id)
      .select("*")
      .single();
    if (updated) certificate = updated as Certificate;

    if (profile?.email) {
      await sendCertificateEmail({
        to: profile.email,
        participantName: reg.certificate_name,
        eventTitle: schoolEvent.title,
        certificateNumber: certificate.certificate_number,
        downloadUrl: `${siteUrl()}/api/sertifikat/${certificate.id}?token=${certificate.verification_token}`,
        verifyUrl: `${siteUrl()}/verifikasi/${certificate.verification_token}`,
      });
    }
  }

  if (reg.status !== "selesai") {
    await admin
      .from("registrations")
      .update({ status: "selesai", completed_at: new Date().toISOString() })
      .eq("id", registrationId);
  }

  return certificate;
}

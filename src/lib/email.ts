// Pengiriman email pemberitahuan lewat Resend.
// Bila RESEND_API_KEY atau EMAIL_FROM belum dipasang, fungsi ini
// mengembalikan false dan penerbitan sertifikat tetap berjalan;
// sertifikat selalu bisa diunduh dari dashboard peserta.
export async function sendCertificateEmail(params: {
  to: string;
  participantName: string;
  eventTitle: string;
  certificateNumber: string;
  downloadUrl: string;
  verifyUrl: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) return false;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: params.to,
        subject: `Sertifikat ${params.eventTitle} sudah terbit`,
        text: [
          `Halo ${params.participantName},`,
          "",
          `Sertifikat kamu untuk event "${params.eventTitle}" di SMK Karya Guna 2 Bekasi sudah terbit.`,
          `Nomor sertifikat: ${params.certificateNumber}`,
          "",
          `Unduh sertifikat: ${params.downloadUrl}`,
          `Verifikasi keaslian: ${params.verifyUrl}`,
          "",
          "Sertifikat juga selalu tersedia di dashboard setelah kamu masuk dengan akun Google.",
        ].join("\n"),
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

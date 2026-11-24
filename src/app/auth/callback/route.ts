import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const rawNext = searchParams.get("next") ?? "/dashboard";
  const next =
    rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : "/dashboard";

  if (!code) {
    return NextResponse.redirect(`${origin}/masuk?error=1`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(`${origin}/masuk?error=1`);
  }

  // Semua akun yang masuk dengan Google berstatus peserta.
  // Akses admin tidak lewat sini: panel admin memakai login sendiri
  // di /admin/login dengan kredensial dari env server.

  return NextResponse.redirect(`${origin}${next}`);
}

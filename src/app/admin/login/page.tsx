import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getAdminSession, isAdminConfigured } from "@/lib/admin-auth";
import AdminLoginForm from "./AdminLoginForm";

export const metadata: Metadata = { title: "Login Admin" };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-14 sm:px-6">
      <div className="w-full rounded-2xl border border-line bg-white p-7 sm:p-9">
        <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-line bg-white p-1">
          <Image
            src="/logo-sekolah.jpg"
            alt="Logo SMK Karya Guna 2 Bekasi"
            width={56}
            height={56}
            className="h-full w-full object-contain"
          />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold tracking-[-0.01em] text-ink-950">
          Login Admin
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          Halaman ini khusus panitia. Akun peserta tidak bisa masuk ke sini.
        </p>
        {isAdminConfigured() ? (
          <AdminLoginForm />
        ) : (
          <p role="alert" className="mt-6 text-sm font-medium text-red-700">
            Login admin belum dikonfigurasi di server. Isi ADMIN_USERNAME,
            ADMIN_PASSWORD_HASH, dan ADMIN_SESSION_SECRET di env server
            terlebih dahulu.
          </p>
        )}
      </div>
    </div>
  );
}

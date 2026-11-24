import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-pine-950 text-pine-100">
      <div className="h-1 bg-gold-400" aria-hidden />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5">
              <Image
                src="/logo-sekolah.jpg"
                alt="Logo SMK Karya Guna 2 Bekasi"
                width={44}
                height={44}
                className="h-full w-full object-contain"
              />
            </span>
            <p className="text-base font-extrabold tracking-[-0.01em] text-white">
              SMK Karya Guna 2 Bekasi
            </p>
          </div>
          <p className="mt-4 max-w-[46ch] text-sm leading-relaxed text-pine-100">
            Website event resmi sekolah. Lihat event yang sedang dibuka, daftar
            sebagai peserta, dan unduh sertifikat elektronik setelah
            menyelesaikan event.
          </p>
        </div>
        <nav aria-label="Tautan event">
          <p className="text-sm font-bold uppercase tracking-[0.08em] text-gold-400">
            Jelajahi
          </p>
          <ul className="mt-4 space-y-2.5 text-sm font-medium">
            <li>
              <Link href="/" className="transition-colors hover:text-white">
                Daftar Event
              </Link>
            </li>
            <li>
              <Link
                href="/verifikasi"
                className="transition-colors hover:text-white"
              >
                Verifikasi Sertifikat
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard"
                className="transition-colors hover:text-white"
              >
                Dashboard Peserta
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Tautan sekolah">
          <p className="text-sm font-bold uppercase tracking-[0.08em] text-gold-400">
            Sekolah
          </p>
          <ul className="mt-4 space-y-2.5 text-sm font-medium">
            <li>
              <a
                href="https://smkkg2.sch.id/"
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-white"
              >
                Website Resmi SMK Karya Guna 2 Bekasi
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-pine-800">
        <p className="mx-auto max-w-6xl px-4 py-5 text-[13px] text-pine-200 sm:px-6">
          SMK Karya Guna 2 Bekasi. Sertifikat yang diterbitkan sistem ini dapat
          diverifikasi keasliannya melalui halaman verifikasi.
        </p>
      </div>
    </footer>
  );
}

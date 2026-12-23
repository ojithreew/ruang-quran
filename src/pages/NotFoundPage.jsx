import { Link } from "react-router-dom";
import { Home } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="relative mx-auto flex min-h-[70vh] w-full max-w-3xl flex-col items-center justify-center px-4 py-10 text-center sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[60%]"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 0%, rgba(16,185,129,0.28) 0%, rgba(16,185,129,0.12) 35%, rgba(16,185,129,0) 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-0 hidden h-[60%] dark:block"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 0%, rgba(4,120,87,0.45) 0%, rgba(4,120,87,0.18) 35%, rgba(4,120,87,0) 70%)",
        }}
      />

      <div className="relative">
        <h1 className="text-6xl font-extrabold tracking-tight text-emerald-900 sm:text-7xl dark:text-emerald-100">
          404
        </h1>

        <p className="mt-3 text-sm font-medium text-stone-700 sm:text-base dark:text-stone-300">
          Halaman tidak ditemukan
        </p>
        <p className="mt-1 max-w-sm text-xs text-stone-500 sm:text-sm dark:text-stone-400">
          Alamat yang kamu buka mungkin salah ketik atau sudah dipindahkan.
        </p>

        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-emerald-700 sm:text-sm dark:bg-emerald-700 dark:hover:bg-emerald-600"
        >
          <Home size={15} />
          Kembali ke beranda
        </Link>
      </div>
    </main>
  );
}
import { X } from "lucide-react";

export const LIBRARY_SECTIONS = [
  {
    id: "quran",
    label: "Baca Al-Qur’an",
    description: "Surah, juz, dan pencarian ayat",
  },
  {
    id: "doa",
    label: "Doa harian",
    description: "Kumpulan doa pilihan",
  },
  {
    id: "asmaulhusna",
    label: "Asmaul Husna",
    description: "99 nama Allah yang indah",
  },
  {
    id: "kisahnabi",
    label: "Kisah 25 Nabi",
    description: "Ringkasan kisah para nabi",
  },
  {
    id: "jadwalsholat",
    label: "Jadwal Sholat",
    description: "Waktu salat sesuai lokasimu",
  },
];

export function ReadingMenu({ open, onClose, onSelect, activeId }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-900/40"
      onClick={onClose}
      role="presentation"
    >
      <section
        className="flex max-h-[85vh] w-full flex-col overflow-hidden rounded-t-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-white shadow-2xl shadow-emerald-900/20 sm:mx-auto sm:max-w-lg sm:rounded-t-2xl sm:rounded-b-none dark:border-stone-900 dark:from-stone-900 dark:via-stone-900 dark:to-stone-900 dark:shadow-black/40"
        role="dialog"
        aria-modal="true"
        aria-label="Pilih halaman"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-emerald-200 dark:bg-stone-700" />

        <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-3 sm:pt-5">
          <h2 className="mt-0.5 text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100">
            MENU
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-stone-500 transition-colors duration-150 hover:bg-white/70 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <div className="flex flex-col gap-1.5">
            {LIBRARY_SECTIONS.map(({ id, label, description }) => {
              const isActive = activeId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelect(id)}
                  className={`group flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all duration-200 ${
                    isActive
                      ? "border-emerald-200 bg-emerald-50 hover:border-emerald-300 hover:bg-emerald-100 dark:border-stone-800 dark:bg-stone-800/60 dark:hover:border-stone-700 dark:hover:bg-stone-800"
                      : "border-stone-200 bg-white hover:border-emerald-200 hover:bg-emerald-50/50 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-stone-700 dark:hover:bg-stone-800/60"
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <strong
                      className={`block truncate text-sm font-semibold ${
                        isActive
                          ? "text-emerald-900 dark:text-emerald-200"
                          : "text-stone-900 dark:text-stone-100"
                      }`}
                    >
                      {label}
                    </strong>
                    <small className="block truncate text-[11px] text-stone-500 dark:text-stone-400">
                      {description}
                    </small>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`shrink-0 text-base leading-none transition-transform duration-200 group-hover:translate-x-0.5 ${
                      isActive
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-stone-300 group-hover:text-emerald-700 dark:text-stone-600 dark:group-hover:text-emerald-400"
                    }`}
                  >
                    ›
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
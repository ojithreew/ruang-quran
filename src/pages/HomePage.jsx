import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownAZ,
  ArrowUpAZ,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ListMusic,
  Search,
} from "lucide-react";

function LoadingOverlay({ label = "Memuat…" }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 py-12 text-stone-500 dark:text-stone-400"
    >
      <div className="relative h-11 w-11 animate-spin">
        <span className="absolute left-1/2 top-0 h-2 w-2 -ml-1 rounded-full bg-emerald-700/80 dark:bg-emerald-400/80" />
        <span className="absolute left-1/2 top-0 h-2 w-2 -ml-1 rounded-full bg-emerald-700/60 [transform-origin:4px_22px] [animation:spin_1.1s_linear_infinite] [animation-delay:-0.36s] dark:bg-emerald-400/60" />
        <span className="absolute left-1/2 top-0 h-2 w-2 -ml-1 rounded-full bg-emerald-700/40 [transform-origin:4px_22px] [animation:spin_1.1s_linear_infinite] [animation-delay:-0.72s] dark:bg-emerald-400/40" />
      </div>
      <p className="text-xs font-medium tracking-wide">{label}</p>
    </div>
  );
}

function TabButton({ active, onClick, icon, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-150 ${
        active
          ? "bg-emerald-800 text-white shadow-sm shadow-emerald-900/20 dark:bg-emerald-700 dark:shadow-emerald-950/40"
          : "bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-stone-50 hover:text-stone-900 dark:bg-stone-900 dark:text-stone-400 dark:ring-stone-800 dark:hover:bg-stone-800 dark:hover:text-stone-100"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

const SORT_MODES = [
  { id: "number-asc", label: "No. naik", icon: <ArrowUpAZ size={13} /> },
  { id: "number-desc", label: "No. turun", icon: <ArrowDownAZ size={13} /> },
  { id: "name-asc", label: "A–Z", icon: <ArrowUpAZ size={13} /> },
  { id: "name-desc", label: "Z–A", icon: <ArrowDownAZ size={13} /> },
];

const JUZ_START = [
  1, 2, 2, 3, 4, 4, 5, 6, 7, 8, 9, 9, 10, 11, 12, 12, 13, 14, 15, 16, 17, 18, 19,
  20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38,
  39, 40, 41, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56,
  57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75,
  76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94,
  95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110,
  111, 112, 113, 114,
];

const JUZ_END = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22,
  23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41,
  42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60,
  61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79,
  80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98,
  99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113,
  114,
];

export default function HomePage({ data, onOpenSurah, onOpenJuz }) {
  const [mode, setMode] = useState("surah");
  const [surahQuery, setSurahQuery] = useState("");
  const [bootstrapped, setBootstrapped] = useState(false);
  const [sortMode, setSortMode] = useState("number-asc");
  const [sortOpen, setSortOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [openJuz, setOpenJuz] = useState(null);
  const sortRef = useRef(null);

  const PAGE_SIZE = 12;

  useEffect(() => {
    let alive = true;
    data
      .ensureSurahs()
      .catch(() => {})
      .finally(() => {
        if (alive) setBootstrapped(true);
      });
    return () => {
      alive = false;
    };
  }, [data.ensureSurahs]);

  useEffect(() => {
    if (!sortOpen) return;
    const onDocClick = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setSortOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setSortOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("touchstart", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("touchstart", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [sortOpen]);

  const filteredSurahs = useMemo(() => {
    const q = surahQuery.toLocaleLowerCase("id").trim();
    const base = !q
      ? data.surahs
      : data.surahs.filter((surah) =>
          `${surah.number} ${surah.name} ${surah.name_arabic} ${surah.meaning}`
            .toLocaleLowerCase("id")
            .includes(q),
        );
    const sorted = [...base];
    if (sortMode === "number-asc") {
      sorted.sort((a, b) => Number(a.number) - Number(b.number));
    } else if (sortMode === "number-desc") {
      sorted.sort((a, b) => Number(b.number) - Number(a.number));
    } else if (sortMode === "name-asc") {
      sorted.sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || ""), "id", {
          sensitivity: "base",
        }),
      );
    } else if (sortMode === "name-desc") {
      sorted.sort((a, b) =>
        String(b.name || "").localeCompare(String(a.name || ""), "id", {
          sensitivity: "base",
        }),
      );
    }
    return sorted;
  }, [data.surahs, surahQuery, sortMode]);

  useEffect(() => {
    setPage(1);
  }, [surahQuery, sortMode, mode]);

  const totalSurahs = data.surahs.length;
  const hasQuery = surahQuery.trim().length > 0;
  const isLoadingSurahList =
    !bootstrapped || (data.browseLoading && totalSurahs === 0);
  const showEmpty =
    bootstrapped &&
    !data.browseLoading &&
    totalSurahs > 0 &&
    hasQuery &&
    filteredSurahs.length === 0;

  const totalPages = Math.max(1, Math.ceil(filteredSurahs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedSurahs = filteredSurahs.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const surahsByJuz = useMemo(() => {
    const map = new Map();
    for (let j = 1; j <= 30; j += 1) map.set(j, []);
    for (const s of data.surahs) {
      const juzField = s.juz ?? s.juz_start ?? s.juz_id;
      if (juzField && map.has(Number(juzField))) {
        map.get(Number(juzField)).push(s);
      }
    }
    const anyHas = Array.from(map.values()).some((arr) => arr.length > 0);
    if (anyHas) {
      for (const arr of map.values()) {
        arr.sort((a, b) => Number(a.number) - Number(b.number));
      }
      return map;
    }
    for (const s of data.surahs) {
      const n = Number(s.number);
      for (let j = 1; j <= 30; j += 1) {
        if (n >= JUZ_START[j - 1] && n <= JUZ_END[j - 1]) {
          map.get(j).push(s);
        }
      }
    }
    for (const arr of map.values()) {
      arr.sort((a, b) => Number(a.number) - Number(b.number));
    }
    return map;
  }, [data.surahs]);

  const tabs = [
    { id: "surah", label: "Surah", icon: <BookOpen size={16} /> },
    { id: "juz", label: "Juz", icon: <ListMusic size={16} /> },
  ];

  const currentSort =
    SORT_MODES.find((m) => m.id === sortMode) || SORT_MODES[0];

  return (
    <main className="mx-auto w-full max-w-5xl pb-4">
      <section className="relative mb-5 overflow-hidden px-3 pb-8 pt-6 sm:px-5 sm:pb-10 sm:pt-8 lg:px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-full"
          style={{
            background:
              "radial-gradient(120% 90% at 50% 0%, rgba(16,185,129,0.28) 0%, rgba(16,185,129,0.12) 35%, rgba(16,185,129,0) 70%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-0 hidden h-full dark:block"
          style={{
            background:
              "radial-gradient(120% 90% at 50% 0%, rgba(4,120,87,0.45) 0%, rgba(4,120,87,0.18) 35%, rgba(4,120,87,0) 70%)",
          }}
        />

        <div className="relative flex items-center justify-center gap-4 sm:gap-6">
          <img
            src="/quran-logo.svg"
            alt=""
            aria-hidden="true"
            className="h-24 w-24 shrink-0 sm:h-32 sm:w-32 dark:hidden"
            style={{
              filter: "drop-shadow(0 4px 12px rgba(4,120,87,0.35))",
            }}
          />
          <img
            src="/quran-logo.svg"
            alt=""
            aria-hidden="true"
            className="hidden h-24 w-24 shrink-0 sm:h-32 sm:w-32 dark:block"
            style={{
              filter:
                "brightness(0) invert(1) drop-shadow(0 4px 12px rgba(4,120,87,0.4))",
            }}
          />
          <h1 className="text-4xl font-extrabold tracking-tight text-emerald-900 sm:text-5xl md:text-6xl dark:text-emerald-100">
            Al-Qur’an
          </h1>
        </div>
      </section>

      <div className="px-3 sm:px-5 lg:px-6">
        <div className="mb-4 flex items-center gap-1.5">
          {tabs.map((tab) => (
            <TabButton
              key={tab.id}
              active={mode === tab.id}
              onClick={() => setMode(tab.id)}
              icon={tab.icon}
            >
              {tab.label}
            </TabButton>
          ))}
        </div>

        {mode === "surah" && (
          <section>
            <div className="mb-3 flex items-center gap-2">
              <label className="relative flex-1">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                />
                <input
                  placeholder="Cari nama atau nomor surah"
                  value={surahQuery}
                  onChange={(e) => setSurahQuery(e.target.value)}
                  className="w-full rounded-lg border border-stone-200 bg-white py-2 pl-9 pr-3 text-xs text-stone-800 outline-none transition-colors duration-150 focus:border-emerald-500 sm:text-sm dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-emerald-500"
                />
              </label>

              <div className="relative" ref={sortRef}>
                <button
                  type="button"
                  onClick={() => setSortOpen((v) => !v)}
                  aria-haspopup="menu"
                  aria-expanded={sortOpen}
                  aria-label={`Urutan: ${currentSort.label}`}
                  className="inline-flex h-[34px] shrink-0 items-center gap-1.5 rounded-lg bg-white px-2.5 text-[11px] font-semibold text-stone-600 ring-1 ring-stone-200 transition-colors duration-150 hover:bg-stone-50 hover:text-stone-900 dark:bg-stone-900 dark:text-stone-400 dark:ring-stone-800 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                >
                  {currentSort.icon}
                  <span>{currentSort.label}</span>
                  <ChevronDown
                    size={13}
                    className={`transition-transform duration-150 ${
                      sortOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {sortOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-30 mt-1 w-40 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-lg shadow-emerald-900/5 dark:border-stone-800 dark:bg-stone-900 dark:shadow-emerald-950/40"
                  >
                    {SORT_MODES.map((opt) => {
                      const active = sortMode === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() => {
                            setSortMode(opt.id);
                            setSortOpen(false);
                          }}
                          className={`flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium transition-colors duration-100 ${
                            active
                              ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : "text-stone-600 hover:bg-stone-50 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                          }`}
                        >
                          <span className="shrink-0">{opt.icon}</span>
                          <span className="flex-1">{opt.label}</span>
                          {active && (
                            <Check
                              size={13}
                              className="shrink-0 text-emerald-700 dark:text-emerald-400"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {isLoadingSurahList && (
              <LoadingOverlay label="Memuat daftar surah…" />
            )}

            {!isLoadingSurahList && pagedSurahs.length > 0 && (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {pagedSurahs.map((s) => (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => onOpenSurah(s.number)}
                    className="group flex items-center gap-2.5 rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-sm hover:shadow-emerald-900/5 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-emerald-700 dark:hover:shadow-emerald-950/30"
                  >
                    <span className="flex h-8 min-w-8 shrink-0 items-center justify-center rounded-md bg-stone-100 px-2 text-[11px] font-semibold text-stone-600 group-hover:bg-emerald-100 group-hover:text-emerald-800 dark:bg-stone-800 dark:text-stone-400 dark:group-hover:bg-emerald-950 dark:group-hover:text-emerald-300">
                      {s.number}
                    </span>
                    <span className="min-w-0 flex-1">
                      <strong className="block truncate text-xs font-semibold text-stone-900 sm:text-sm dark:text-stone-100">
                        {s.name}
                      </strong>
                      <small className="block truncate text-[10px] text-stone-500 sm:text-[11px] dark:text-stone-400">
                        {s.meaning} · {s.total_verses} ayat
                      </small>
                    </span>
                    <span
                      lang="ar"
                      dir="rtl"
                      className="shrink-0 font-serif text-lg leading-none text-emerald-800 dark:text-emerald-400"
                    >
                      {s.name_arabic}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {!isLoadingSurahList && totalPages > 1 && (
              <div className="mt-4 flex items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  aria-label="Halaman sebelumnya"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-stone-600 ring-1 ring-stone-200 transition-colors duration-150 hover:bg-stone-50 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-stone-900 dark:text-stone-400 dark:ring-stone-800 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                >
                  <ChevronLeft size={15} />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(
                    (n) =>
                      n === 1 ||
                      n === totalPages ||
                      Math.abs(n - safePage) <= 1,
                  )
                  .map((n, idx, arr) => {
                    const prev = arr[idx - 1];
                    const showEllipsis = prev && n - prev > 1;
                    return (
                      <span key={n} className="flex items-center gap-1.5">
                        {showEllipsis && (
                          <span className="px-1 text-xs text-stone-400 dark:text-stone-500">
                            …
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setPage(n)}
                          className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-semibold transition-colors duration-150 ${
                            safePage === n
                              ? "bg-emerald-800 text-white dark:bg-emerald-700"
                              : "bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-stone-50 hover:text-stone-900 dark:bg-stone-900 dark:text-stone-400 dark:ring-stone-800 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                          }`}
                        >
                          {n}
                        </button>
                      </span>
                    );
                  })}

                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  aria-label="Halaman berikutnya"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-stone-600 ring-1 ring-stone-200 transition-colors duration-150 hover:bg-stone-50 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-stone-900 dark:text-stone-400 dark:ring-stone-800 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            )}

            {showEmpty && (
              <p className="py-10 text-center text-xs text-stone-500 dark:text-stone-400">
                Surah tidak ditemukan.
              </p>
            )}
          </section>
        )}

        {mode === "juz" && (
          <section className="flex flex-col gap-2">
            {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => {
              const list = surahsByJuz.get(n) || [];
              const open = openJuz === n;
              return (
                <div
                  key={n}
                  className="overflow-hidden rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900"
                >
                  <div className="flex items-center gap-2 px-3 py-2.5 sm:px-4">
                    <button
                      type="button"
                      onClick={() => setOpenJuz(open ? null : n)}
                      aria-expanded={open}
                      className="group flex flex-1 items-center gap-3 text-left"
                    >
                      <span className="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 px-2 text-sm font-bold text-emerald-700 transition-colors duration-150 group-hover:bg-emerald-800 group-hover:text-white dark:bg-emerald-950 dark:text-emerald-300 dark:group-hover:bg-emerald-700 dark:group-hover:text-white">
                        {n}
                      </span>
                      <strong className="flex-1 text-sm font-semibold text-stone-900 sm:text-base dark:text-stone-100">
                        Juz {n}
                      </strong>
                      <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
                        {list.length} surah
                      </span>
                      <ChevronDown
                        size={15}
                        className={`shrink-0 text-stone-400 transition-transform duration-200 dark:text-stone-500 ${
                          open ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenJuz(n)}
                      aria-label={`Buka Juz ${n}`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-stone-600 ring-1 ring-stone-200 transition-colors duration-150 hover:bg-emerald-50 hover:text-emerald-800 hover:ring-emerald-200 dark:bg-stone-900 dark:text-stone-400 dark:ring-stone-800 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300 dark:hover:ring-emerald-800"
                    >
                      <ArrowRight size={14} />
                    </button>
                  </div>

                  {open && list.length > 0 && (
                    <div className="grid gap-2 border-t border-stone-100 px-3 py-3 sm:grid-cols-2 sm:px-4 dark:border-stone-800">
                      {list.map((s) => (
                        <button
                          key={`${n}-${s.number}`}
                          type="button"
                          onClick={() => onOpenSurah(s.number)}
                          className="group flex items-center gap-2.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-2 text-left transition-all duration-150 hover:border-emerald-300 hover:bg-emerald-50 dark:border-stone-800 dark:bg-stone-800/60 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/40"
                        >
                          <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-md bg-white px-1.5 text-[10px] font-semibold text-stone-500 group-hover:bg-emerald-100 group-hover:text-emerald-800 dark:bg-stone-900 dark:text-stone-400 dark:group-hover:bg-emerald-950 dark:group-hover:text-emerald-300">
                            {s.number}
                          </span>
                          <span className="min-w-0 flex-1">
                            <strong className="block truncate text-[11px] font-semibold text-stone-900 sm:text-xs dark:text-stone-100">
                              {s.name}
                            </strong>
                            <small className="block truncate text-[10px] text-stone-500 dark:text-stone-400">
                              {s.total_verses} ayat
                            </small>
                          </span>
                          <span
                            lang="ar"
                            dir="rtl"
                            className="shrink-0 font-serif text-base leading-none text-emerald-800 dark:text-emerald-400"
                          >
                            {s.name_arabic}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
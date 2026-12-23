import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  LoaderCircle,
  MapPin,
  Search,
  X,
} from "lucide-react";
import {
  fetchKisahNabi,
  searchKisahNabi,
} from "../lib/kisahnabi.js";

const ARABIC_STYLE = {
  letterSpacing: 0,
  wordSpacing: 0,
  fontFeatureSettings: '"liga" 1, "calt" 1, "mark" 1, "mkmk" 1',
  fontVariantLigatures: "common-ligatures contextual",
  textRendering: "optimizeLegibility",
  WebkitFontSmoothing: "antialiased",
};

const CARD_COLORS = [
  "border-emerald-200/80 bg-emerald-50/70 hover:border-emerald-300 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:hover:border-emerald-700",
  "border-sky-200/80 bg-sky-50/70 hover:border-sky-300 dark:border-sky-900/60 dark:bg-sky-950/30 dark:hover:border-sky-700",
  "border-amber-200/80 bg-amber-50/70 hover:border-amber-300 dark:border-amber-900/60 dark:bg-amber-950/30 dark:hover:border-amber-700",
  "border-rose-200/80 bg-rose-50/70 hover:border-rose-300 dark:border-rose-900/60 dark:bg-rose-950/30 dark:hover:border-rose-700",
  "border-violet-200/80 bg-violet-50/70 hover:border-violet-300 dark:border-violet-900/60 dark:bg-violet-950/30 dark:hover:border-violet-700",
  "border-teal-200/80 bg-teal-50/70 hover:border-teal-300 dark:border-teal-900/60 dark:bg-teal-950/30 dark:hover:border-teal-700",
  "border-fuchsia-200/80 bg-fuchsia-50/70 hover:border-fuchsia-300 dark:border-fuchsia-900/60 dark:bg-fuchsia-950/30 dark:hover:border-fuchsia-700",
  "border-lime-200/80 bg-lime-50/70 hover:border-lime-300 dark:border-lime-900/60 dark:bg-lime-950/30 dark:hover:border-lime-700",
];

function Loading({ label = "Memuat kisah nabi…" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-stone-500 dark:text-stone-400">
      <LoaderCircle
        size={20}
        className="animate-spin text-emerald-700 dark:text-emerald-400"
      />
      <span className="text-xs font-medium">{label}</span>
    </div>
  );
}

function Empty({ title, description }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-stone-200 bg-stone-50 py-10 text-center dark:border-stone-800 dark:bg-stone-900">
      <BookOpen size={20} className="text-emerald-700 dark:text-emerald-400" />
      <h3 className="text-xs font-semibold text-stone-900 dark:text-stone-100">
        {title}
      </h3>
      {description && (
        <p className="max-w-xs px-4 text-[11px] text-stone-500 dark:text-stone-400">
          {description}
        </p>
      )}
    </div>
  );
}

function KisahCard({ item, index, onOpen }) {
  const color = CARD_COLORS[index % CARD_COLORS.length];
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`group flex w-full items-start gap-3 rounded-xl border px-3 py-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm sm:px-4 ${color}`}
    >
      <span className="flex h-8 min-w-8 shrink-0 items-center justify-center rounded-md bg-white/80 px-1.5 text-[11px] font-bold text-stone-500 dark:bg-stone-900/70 dark:text-stone-400">
        {item.id}
      </span>
      <span className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <strong className="min-w-0 flex-1 truncate text-sm font-semibold text-stone-900 dark:text-stone-100">
            {item.title}
          </strong>
          <span
            lang="ar"
            dir="rtl"
            className="shrink-0 font-serif text-lg leading-none text-emerald-800 dark:text-emerald-400"
            style={ARABIC_STYLE}
          >
            {item.arabic}
          </span>
        </div>
        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
          {item.summary}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-stone-500 dark:text-stone-400">
          <span className="inline-flex items-center gap-1">
            <MapPin size={10} />
            {item.location}
          </span>
          <span className="text-stone-300 dark:text-stone-700">·</span>
          <span>{item.era}</span>
        </div>
      </span>
      <ChevronRight
        size={15}
        className="mt-1 shrink-0 text-stone-300 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-emerald-700 dark:text-stone-600 dark:group-hover:text-emerald-400"
      />
    </button>
  );
}

function KisahReader({ item, index, total, onPrev, onNext, onBack }) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-600 ring-1 ring-stone-200 transition-colors duration-150 hover:bg-stone-50 hover:text-stone-900 dark:bg-stone-900 dark:text-stone-400 dark:ring-stone-800 dark:hover:bg-stone-800 dark:hover:text-stone-100"
        >
          <ArrowLeft size={13} /> Kembali
        </button>
        <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
          {index + 1} / {total}
        </span>
      </div>

      <article className="overflow-hidden rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
        <header className="border-b border-stone-100 px-4 py-3 sm:px-5 dark:border-stone-800">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h1 className="text-lg font-bold tracking-tight text-stone-900 sm:text-xl dark:text-stone-100">
                {item.title}
              </h1>
              <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                {item.era}
              </p>
            </div>
            <span
              lang="ar"
              dir="rtl"
              className="shrink-0 font-serif text-2xl leading-none text-emerald-800 dark:text-emerald-400"
              style={ARABIC_STYLE}
            >
              {item.arabic}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-stone-500 dark:text-stone-400">
            <span className="inline-flex items-center gap-1">
              <MapPin size={11} />
              {item.location}
            </span>
          </div>
        </header>

        <div className="px-4 py-4 sm:px-5">
          {item.summary && (
            <p className="text-sm font-medium leading-relaxed text-stone-800 dark:text-stone-200">
              {item.summary}
            </p>
          )}

          {item.story && (
            <p className="mt-3 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
              {item.story}
            </p>
          )}

          {item.lessons?.length > 0 && (
            <div className="mt-4 rounded-lg border border-emerald-100 bg-emerald-50/50 p-3 dark:border-emerald-900 dark:bg-emerald-950/30">
              <h2 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                Pelajaran
              </h2>
              <ul className="mt-2 flex flex-col gap-1.5">
                {item.lessons.map((lesson, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-[12px] leading-relaxed text-stone-700 dark:text-stone-300"
                  >
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                    <span>{lesson}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {item.quran_references?.length > 0 && (
            <div className="mt-4">
              <h2 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                Rujukan Al-Qur’an
              </h2>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {item.quran_references.map((ref, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center rounded-md border border-stone-200 bg-stone-50 px-2 py-0.5 text-[11px] font-medium text-stone-700 dark:border-stone-800 dark:bg-stone-800/60 dark:text-stone-300"
                  >
                    {ref}
                  </span>
                ))}
              </div>
            </div>
          )}

          {item.source && (
            <p className="mt-4 border-t border-stone-100 pt-3 text-[11px] text-stone-400 dark:border-stone-800 dark:text-stone-500">
              <span className="font-semibold text-stone-500 dark:text-stone-400">
                Sumber:
              </span>{" "}
              {item.source}
            </p>
          )}
        </div>
      </article>

      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onPrev}
          disabled={index <= 0}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-semibold text-stone-600 ring-1 ring-stone-200 transition-colors duration-150 hover:bg-stone-50 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-stone-900 dark:text-stone-400 dark:ring-stone-800 dark:hover:bg-stone-800 dark:hover:text-stone-100"
        >
          <ArrowLeft size={14} /> Sebelumnya
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={index >= total - 1}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3 py-2 text-[11px] font-semibold text-white transition-colors duration-150 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-emerald-700 dark:hover:bg-emerald-600"
        >
          Berikutnya <ChevronRight size={14} />
        </button>
      </div>
    </section>
  );
}

export default function KisahNabiPage() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const items = await fetchKisahNabi();
      setList(items);
    } catch (err) {
      setError(err.message || "Kisah nabi belum bisa dimuat.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () => searchKisahNabi(list, query),
    [list, query],
  );

  const selected = selectedIndex !== null ? filtered[selectedIndex] : null;

  const handleBack = () => {
    setSelectedIndex(null);
  };

  const handlePrev = () => {
    setSelectedIndex((i) => (i === null || i <= 0 ? i : i - 1));
  };

  const handleNext = () => {
    setSelectedIndex((i) =>
      i === null || i >= filtered.length - 1 ? i : i + 1,
    );
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-3 pb-4 pt-4 sm:px-5 sm:pt-6 lg:px-6">
      {selected ? (
        <KisahReader
          item={selected}
          index={selectedIndex}
          total={filtered.length}
          onPrev={handlePrev}
          onNext={handleNext}
          onBack={handleBack}
        />
      ) : (
        <section>
          <header className="mb-3">
            <h1 className="text-xl font-bold tracking-tight text-stone-900 sm:text-2xl dark:text-stone-100">
              Kisah 25 Nabi
            </h1>
            <p className="mt-1 max-w-lg text-xs text-stone-500 sm:text-sm dark:text-stone-400">
              Ringkasan kisah para nabi berdasarkan Al-Qur’an dan literatur
              sejarah Islam klasik.
            </p>
          </header>

          <div className="mb-4">
            <label className="relative block">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
              />
              <input
                placeholder="Cari nama nabi, era, atau lokasi…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-lg border border-stone-200 bg-white py-2 pl-9 pr-3 text-xs text-stone-800 outline-none transition-colors duration-150 focus:border-emerald-500 sm:text-sm dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-emerald-500"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Hapus pencarian"
                  onClick={() => setQuery("")}
                  className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:text-stone-500 dark:hover:bg-stone-800 dark:hover:text-stone-200"
                >
                  <X size={13} />
                </button>
              )}
            </label>
          </div>

          {loading && <Loading label="Memuat kisah nabi…" />}

          {!loading && error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-900">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                <BookOpen size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <strong className="block text-xs font-semibold text-stone-900 dark:text-stone-100">
                  Kisah nabi belum bisa dimuat
                </strong>
                <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                  {error}
                </p>
                <button
                  type="button"
                  onClick={load}
                  className="mt-2 inline-flex items-center rounded-lg bg-emerald-800 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                >
                  Coba lagi
                </button>
              </div>
            </div>
          )}

          {!loading && !error && filtered.length === 0 && (
            <Empty
              title="Belum ada yang cocok"
              description="Coba kata lain, misalnya 'Adam', 'Musa', atau 'Mesir'."
            />
          )}

          {!loading && !error && filtered.length > 0 && (
            <div className="flex flex-col gap-2">
              {filtered.map((item, idx) => (
                <KisahCard
                  key={item.id ?? item.slug}
                  item={item}
                  index={idx}
                  onOpen={() => setSelectedIndex(idx)}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
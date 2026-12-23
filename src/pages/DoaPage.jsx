import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Search,
  Shuffle,
  X,
} from "lucide-react";
import {
  fetchDoaList,
  searchDoa,
  sortDoaByPriority,
  stripDoaSource,
} from "../lib/doa.js";

const ARABIC_STYLE = {
  letterSpacing: 0,
  wordSpacing: 0,
  fontFeatureSettings: '"liga" 1, "calt" 1, "mark" 1, "mkmk" 1',
  fontVariantLigatures: "common-ligatures contextual",
  textRendering: "optimizeLegibility",
  WebkitFontSmoothing: "antialiased",
};

const GROUP_ORDER = [
  "Doa Harian",
  "Doa Ibadah",
  "Doa Perlindungan",
  "Doa Kesehatan",
  "Doa Rezeki & Urusan",
  "Doa Keluarga",
  "Doa Perjalanan",
  "Doa Taubat & Syukur",
  "Doa Lainnya",
];

const CATEGORY_COLORS = [
  {
    card: "border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-100/70 hover:border-emerald-400 dark:border-emerald-900/70 dark:from-emerald-950/40 dark:to-emerald-950/20 dark:hover:border-emerald-700",
    icon: "bg-emerald-200/70 text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-300",
    title: "text-emerald-900 dark:text-emerald-200",
    count: "text-emerald-700/80 dark:text-emerald-400/70",
  },
  {
    card: "border-sky-200 bg-gradient-to-br from-sky-50 to-sky-100/70 hover:border-sky-400 dark:border-sky-900/70 dark:from-sky-950/40 dark:to-sky-950/20 dark:hover:border-sky-700",
    icon: "bg-sky-200/70 text-sky-800 dark:bg-sky-900/70 dark:text-sky-300",
    title: "text-sky-900 dark:text-sky-200",
    count: "text-sky-700/80 dark:text-sky-400/70",
  },
  {
    card: "border-amber-200 bg-gradient-to-br from-amber-50 to-amber-100/70 hover:border-amber-400 dark:border-amber-900/70 dark:from-amber-950/40 dark:to-amber-950/20 dark:hover:border-amber-700",
    icon: "bg-amber-200/70 text-amber-800 dark:bg-amber-900/70 dark:text-amber-300",
    title: "text-amber-900 dark:text-amber-200",
    count: "text-amber-700/80 dark:text-amber-400/70",
  },
  {
    card: "border-rose-200 bg-gradient-to-br from-rose-50 to-rose-100/70 hover:border-rose-400 dark:border-rose-900/70 dark:from-rose-950/40 dark:to-rose-950/20 dark:hover:border-rose-700",
    icon: "bg-rose-200/70 text-rose-800 dark:bg-rose-900/70 dark:text-rose-300",
    title: "text-rose-900 dark:text-rose-200",
    count: "text-rose-700/80 dark:text-rose-400/70",
  },
  {
    card: "border-violet-200 bg-gradient-to-br from-violet-50 to-violet-100/70 hover:border-violet-400 dark:border-violet-900/70 dark:from-violet-950/40 dark:to-violet-950/20 dark:hover:border-violet-700",
    icon: "bg-violet-200/70 text-violet-800 dark:bg-violet-900/70 dark:text-violet-300",
    title: "text-violet-900 dark:text-violet-200",
    count: "text-violet-700/80 dark:text-violet-400/70",
  },
  {
    card: "border-teal-200 bg-gradient-to-br from-teal-50 to-teal-100/70 hover:border-teal-400 dark:border-teal-900/70 dark:from-teal-950/40 dark:to-teal-950/20 dark:hover:border-teal-700",
    icon: "bg-teal-200/70 text-teal-800 dark:bg-teal-900/70 dark:text-teal-300",
    title: "text-teal-900 dark:text-teal-200",
    count: "text-teal-700/80 dark:text-teal-400/70",
  },
  {
    card: "border-fuchsia-200 bg-gradient-to-br from-fuchsia-50 to-fuchsia-100/70 hover:border-fuchsia-400 dark:border-fuchsia-900/70 dark:from-fuchsia-950/40 dark:to-fuchsia-950/20 dark:hover:border-fuchsia-700",
    icon: "bg-fuchsia-200/70 text-fuchsia-800 dark:bg-fuchsia-900/70 dark:text-fuchsia-300",
    title: "text-fuchsia-900 dark:text-fuchsia-200",
    count: "text-fuchsia-700/80 dark:text-fuchsia-400/70",
  },
  {
    card: "border-orange-200 bg-gradient-to-br from-orange-50 to-orange-100/70 hover:border-orange-400 dark:border-orange-900/70 dark:from-orange-950/40 dark:to-orange-950/20 dark:hover:border-orange-700",
    icon: "bg-orange-200/70 text-orange-800 dark:bg-orange-900/70 dark:text-orange-300",
    title: "text-orange-900 dark:text-orange-200",
    count: "text-orange-700/80 dark:text-orange-400/70",
  },
  {
    card: "border-lime-200 bg-gradient-to-br from-lime-50 to-lime-100/70 hover:border-lime-400 dark:border-lime-900/70 dark:from-lime-950/40 dark:to-lime-950/20 dark:hover:border-lime-700",
    icon: "bg-lime-200/70 text-lime-800 dark:bg-lime-900/70 dark:text-lime-300",
    title: "text-lime-900 dark:text-lime-200",
    count: "text-lime-700/80 dark:text-lime-400/70",
  },
];

function Loading({ label = "Memuat doa…" }) {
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

function BackButton({ onClick, children = "Kembali" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-600 ring-1 ring-stone-200 transition-colors duration-150 hover:bg-stone-50 hover:text-stone-900 dark:bg-stone-900 dark:text-stone-400 dark:ring-stone-800 dark:hover:bg-stone-800 dark:hover:text-stone-100"
    >
      <ArrowLeft size={13} /> {children}
    </button>
  );
}

function ShuffleButton({ onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-600 ring-1 ring-stone-200 transition-colors duration-150 hover:bg-stone-50 hover:text-emerald-700 hover:ring-emerald-200 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-stone-900 dark:text-stone-400 dark:ring-stone-800 dark:hover:bg-stone-800 dark:hover:text-emerald-400 dark:hover:ring-emerald-800"
    >
      <Shuffle size={13} /> Acak
    </button>
  );
}

function SearchBox({ value, onChange, placeholder }) {
  return (
    <label className="relative block">
      <Search
        size={15}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
      />
      <input
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-stone-200 bg-white py-2 pl-9 pr-3 text-xs text-stone-800 outline-none transition-colors duration-150 focus:border-emerald-500 sm:text-sm dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-emerald-500"
      />
      {value && (
        <button
          type="button"
          aria-label="Hapus pencarian"
          onClick={() => onChange("")}
          className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:text-stone-500 dark:hover:bg-stone-800 dark:hover:text-stone-200"
        >
          <X size={13} />
        </button>
      )}
    </label>
  );
}

function CategoryCard({ category, count, onOpen, colorIndex }) {
  const c = CATEGORY_COLORS[colorIndex % CATEGORY_COLORS.length];
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`group flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${c.card}`}
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${c.icon}`}
      >
        <BookOpen size={16} />
      </span>
      <span className="min-w-0 flex-1">
        <strong
          className={`block truncate text-xs font-semibold sm:text-sm ${c.title}`}
        >
          {category}
        </strong>
        <small
          className={`block text-[10px] font-medium sm:text-[11px] ${c.count}`}
        >
          {count} doa
        </small>
      </span>
      <ChevronRight
        size={14}
        className="shrink-0 text-stone-300 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-emerald-700 dark:text-stone-600 dark:group-hover:text-emerald-400"
      />
    </button>
  );
}

function DoaCard({ doa, index, onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex w-full items-start gap-3 rounded-xl border border-stone-200 bg-white px-4 py-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-sm hover:shadow-emerald-900/5 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-emerald-700 dark:hover:shadow-emerald-950/30"
    >
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-[11px] font-bold text-stone-500 transition-colors duration-150 group-hover:bg-emerald-100 group-hover:text-emerald-800 dark:bg-stone-800 dark:text-stone-400 dark:group-hover:bg-emerald-950 dark:group-hover:text-emerald-300">
        {index + 1}
      </span>
      <span className="min-w-0 flex-1">
        <strong className="block truncate text-sm font-semibold text-stone-900 dark:text-stone-100">
          {doa.title}
        </strong>
        <span
          lang="ar"
          dir="rtl"
          className="mt-2 block truncate text-right text-lg leading-none text-emerald-800 dark:text-emerald-400"
          style={ARABIC_STYLE}
        >
          {doa.arabic}
        </span>
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
          {doa.translation}
        </p>
      </span>
      <ChevronRight
        size={16}
        className="mt-1 shrink-0 text-stone-300 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-emerald-700 dark:text-stone-600 dark:group-hover:text-emerald-400"
      />
    </button>
  );
}

function DoaReader({ doa, index, total, onPrev, onNext, onBack }) {
  const sourceClean = stripDoaSource(doa.source);

  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-2">
        <BackButton onClick={onBack} />
        <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
          {index + 1} / {total}
        </span>
      </div>

      <article className="overflow-hidden rounded-xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
        <header className="border-b border-stone-100 px-4 py-3 sm:px-5 dark:border-stone-800">
          <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            {doa.category || "Doa"}
          </span>
          <h1 className="mt-1.5 text-lg font-bold tracking-tight text-stone-900 sm:text-xl dark:text-stone-100">
            {doa.title}
          </h1>
        </header>

        <div className="px-4 py-4 sm:px-5">
          {doa.arabic && (
            <p
              lang="ar"
              dir="rtl"
              className="text-right text-stone-900 dark:text-stone-100"
              style={{
                ...ARABIC_STYLE,
                fontSize: "var(--arabic-size, 26px)",
                lineHeight: 2,
              }}
            >
              {doa.arabic}
            </p>
          )}

          {doa.latin && (
            <p className="mt-3 text-[12px] italic leading-relaxed text-stone-500 dark:text-stone-400">
              {doa.latin}
            </p>
          )}

          {doa.translation && (
            <p
              className="mt-3 leading-relaxed text-stone-700 dark:text-stone-300"
              style={{ fontSize: "var(--translation-size, 14px)" }}
            >
              {doa.translation}
            </p>
          )}

          {sourceClean && (
            <p className="mt-3 border-t border-stone-100 pt-3 text-[11px] text-stone-400 dark:border-stone-800 dark:text-stone-500">
              <span className="font-semibold text-stone-500 dark:text-stone-400">
                Sumber:
              </span>{" "}
              {sourceClean}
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
          <ChevronLeft size={14} /> Sebelumnya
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

export default function DoaPage() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const items = await fetchDoaList();
      setList(items);
    } catch (err) {
      setError(err.message || "Doa belum bisa dimuat.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const categories = useMemo(() => {
    const map = new Map();
    for (const item of list) {
      const key = item.category || "Doa Lainnya";
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    }
    const arr = Array.from(map.entries()).map(([name, items]) => ({
      name,
      items,
    }));
    arr.sort((a, b) => {
      const ia = GROUP_ORDER.indexOf(a.name);
      const ib = GROUP_ORDER.indexOf(b.name);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });
    return arr;
  }, [list]);

  const categoryItems = useMemo(() => {
    if (!category) return [];
    const found = categories.find((c) => c.name === category);
    return found ? found.items : [];
  }, [categories, category]);

  const filteredCategoryItems = useMemo(() => {
    const filtered = searchDoa(categoryItems, query);
    return sortDoaByPriority(filtered);
  }, [categoryItems, query]);

  const selectedDoa =
    selectedIndex !== null ? filteredCategoryItems[selectedIndex] : null;

  const handleBack = () => {
    if (selectedIndex !== null) {
      setSelectedIndex(null);
    } else if (category) {
      setCategory(null);
      setQuery("");
    }
  };

  const handlePrev = () => {
    setSelectedIndex((i) => (i === null || i <= 0 ? i : i - 1));
  };

  const handleNext = () => {
    setSelectedIndex((i) =>
      i === null || i >= filteredCategoryItems.length - 1 ? i : i + 1,
    );
  };

  const handleShuffle = () => {
    if (filteredCategoryItems.length <= 1) return;
    let next = Math.floor(Math.random() * filteredCategoryItems.length);
    if (next === selectedIndex) {
      next = (next + 1) % filteredCategoryItems.length;
    }
    setSelectedIndex(next);
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-3 pb-4 pt-4 sm:px-5 sm:pt-6 lg:px-6">
      {selectedDoa ? (
        <DoaReader
          doa={selectedDoa}
          index={selectedIndex}
          total={filteredCategoryItems.length}
          onPrev={handlePrev}
          onNext={handleNext}
          onBack={handleBack}
        />
      ) : category ? (
        <section>
          <div className="mb-3 flex items-center justify-between gap-2">
            <BackButton onClick={handleBack}>Pilih kategori</BackButton>
            <ShuffleButton
              onClick={handleShuffle}
              disabled={filteredCategoryItems.length <= 1}
            />
          </div>

          <header className="mb-3">
            <h1 className="text-lg font-bold tracking-tight text-stone-900 sm:text-xl dark:text-stone-100">
              {category}
            </h1>
            <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
              {filteredCategoryItems.length} doa
            </p>
          </header>

          <div className="mb-4">
            <SearchBox
              value={query}
              onChange={setQuery}
              placeholder="Cari doa di kategori ini…"
            />
          </div>

          {filteredCategoryItems.length === 0 ? (
            <Empty
              title="Belum ada doa yang cocok"
              description="Coba kata lain atau kembali ke daftar kategori."
            />
          ) : (
            <div className="flex flex-col gap-2.5">
              {filteredCategoryItems.map((doa, idx) => (
                <DoaCard
                  key={doa.id ?? doa.slug}
                  doa={doa}
                  index={idx}
                  onOpen={() => setSelectedIndex(idx)}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <section>
          <header className="mb-4">
            <h1 className="text-xl font-bold tracking-tight text-stone-900 sm:text-2xl dark:text-stone-100">
              Doa harian
            </h1>
            <p className="mt-1 max-w-lg text-xs text-stone-500 sm:text-sm dark:text-stone-400">
              Pilih kategori untuk melihat kumpulan doanya.
            </p>
          </header>

          {loading && <Loading label="Memuat kategori…" />}

          {!loading && error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-900">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                <BookOpen size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <strong className="block text-xs font-semibold text-stone-900 dark:text-stone-100">
                  Doa belum bisa dimuat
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

          {!loading && !error && categories.length === 0 && (
            <Empty
              title="Belum ada doa"
              description="Data doa belum tersedia saat ini."
            />
          )}

          {!loading && !error && categories.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((c, idx) => (
                <CategoryCard
                  key={c.name}
                  category={c.name}
                  count={c.items.length}
                  colorIndex={idx}
                  onOpen={() => {
                    setCategory(c.name);
                    setQuery("");
                  }}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
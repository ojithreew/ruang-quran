import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, LoaderCircle, Search, X } from "lucide-react";
import { fetchAsmaulHusna, searchAsma } from "../lib/asmaulhusna.js";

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

function Loading({ label = "Memuat Asmaul Husna…" }) {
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

function Equalizer() {
  return (
    <div
      aria-hidden="true"
      className="flex h-3 items-end justify-center gap-[2px]"
    >
      <span className="eq-bar w-[2px] rounded-sm bg-emerald-600 dark:bg-emerald-400" style={{ animationDelay: "0ms" }} />
      <span className="eq-bar w-[2px] rounded-sm bg-emerald-600 dark:bg-emerald-400" style={{ animationDelay: "150ms" }} />
      <span className="eq-bar w-[2px] rounded-sm bg-emerald-600 dark:bg-emerald-400" style={{ animationDelay: "300ms" }} />
      <span className="eq-bar w-[2px] rounded-sm bg-emerald-600 dark:bg-emerald-400" style={{ animationDelay: "450ms" }} />
    </div>
  );
}

function AsmaCard({ item, index, playing, onClick }) {
  const color = CARD_COLORS[index % CARD_COLORS.length];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={playing ? `Jeda ${item.title}` : `Putar ${item.title}`}
      className={`group relative flex min-h-[112px] w-full flex-col items-center justify-center gap-1 rounded-lg border px-1.5 py-2 text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${color} ${
        playing
          ? "ring-2 ring-emerald-500/60 dark:ring-emerald-400/60"
          : ""
      }`}
    >
      <span className="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-sm bg-white/80 px-1 text-[9px] font-bold leading-none text-stone-500 dark:bg-stone-900/70 dark:text-stone-400">
        {item.id}
      </span>
      <span
        lang="ar"
        dir="rtl"
        className="mt-0.5 max-w-full truncate font-serif text-2xl leading-tight text-stone-900 dark:text-stone-100"
        style={ARABIC_STYLE}
      >
        {item.arabic}
      </span>
      <strong className="line-clamp-1 max-w-full text-[12px] font-semibold text-stone-800 dark:text-stone-200">
        {item.title}
      </strong>
      <small className="line-clamp-1 max-w-full text-[10px] text-stone-500 dark:text-stone-400">
        {item.translation}
      </small>

      <div className="mt-0.5 h-3 w-full">
        {playing && <Equalizer />}
      </div>
    </button>
  );
}

export default function AsmaulHusnaPage() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [playingId, setPlayingId] = useState(null);
  const audioRef = useRef(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const items = await fetchAsmaulHusna();
      setList(items);
    } catch (err) {
      setError(err.message || "Asmaul Husna belum bisa dimuat.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onEnded = () => setPlayingId(null);
    const onError = () => setPlayingId(null);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);
    return () => {
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, []);

  useEffect(() => {
    return () => {
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.src = "";
      }
    };
  }, []);

  const filtered = useMemo(() => searchAsma(list, query), [list, query]);

  const handleClick = (item) => {
    const audio = audioRef.current;
    if (!audio || !item.audio_url) return;

    if (playingId === item.id) {
      audio.pause();
      audio.currentTime = 0;
      setPlayingId(null);
      return;
    }

    audio.pause();
    audio.src = item.audio_url;
    audio.currentTime = 0;
    setPlayingId(item.id);
    audio.play().catch(() => setPlayingId(null));
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-3 pb-4 pt-4 sm:px-5 sm:pt-6 lg:px-6">
      <style>{`
        @keyframes eq {
          0%, 100% { height: 15%; }
          50% { height: 100%; }
        }
        .eq-bar {
          height: 30%;
          animation: eq 800ms ease-in-out infinite;
        }
      `}</style>

      <header className="mb-3">
        <h1 className="text-xl font-bold tracking-tight text-stone-900 sm:text-2xl dark:text-stone-100">
          Asmaul Husna
        </h1>
        <p className="mt-1 max-w-lg text-xs text-stone-500 sm:text-sm dark:text-stone-400">
          99 nama Allah yang indah. Ketuk kartu untuk mendengar bacaannya.
        </p>
      </header>

      <div className="mb-4">
        <label className="relative block">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500"
          />
          <input
            placeholder="Cari nama, arti, atau latin…"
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

      <audio ref={audioRef} preload="none" />

      {loading && <Loading label="Memuat Asmaul Husna…" />}

      {!loading && error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-900">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
            <BookOpen size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <strong className="block text-xs font-semibold text-stone-900 dark:text-stone-100">
              Asmaul Husna belum bisa dimuat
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
          description="Coba kata lain, misalnya 'rahman', 'Pengasih', atau 'malik'."
        />
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map((item, idx) => (
            <AsmaCard
              key={item.id ?? item.slug}
              item={item}
              index={idx}
              playing={playingId === item.id}
              onClick={() => handleClick(item)}
            />
          ))}
        </div>
      )}
    </main>
  );
}
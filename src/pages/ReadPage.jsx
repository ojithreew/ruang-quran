import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  FileDown,
  ListMusic,
  LoaderCircle,
  Pause,
  Play,
  Printer,
  Search,
} from "lucide-react";
import { usePlayer } from "../context/PlayerContext.jsx";

const DEFAULT_SURAH = 1;

const ARABIC_TEXT_STYLE = {
  letterSpacing: 0,
  wordSpacing: 0,
  fontFeatureSettings: '"liga" 1, "calt" 1, "mark" 1, "mkmk" 1',
  fontVariantLigatures: "common-ligatures contextual",
  textRendering: "optimizeLegibility",
  WebkitFontSmoothing: "antialiased",
};

function stripBasmalah(verse) {
  if (!verse) return verse;
  const arabic = verse.arabic || "";
  const strippedArabic = (() => {
    const normalized = arabic
      .replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, "")
      .replace(/ٱ/g, "ا");
    const basmalahNormalized = "بسم الله الرحمن الرحيم";
    if (!normalized.startsWith(basmalahNormalized)) return arabic;
    const basmalahLength = basmalahNormalized.length;
    let count = 0;
    let cutIndex = arabic.length;
    for (let i = 0; i < arabic.length; i += 1) {
      const ch = arabic[i];
      const chNorm = ch
        .replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, "")
        .replace(/ٱ/g, "ا");
      if (chNorm) {
        count += chNorm.length;
        if (count >= basmalahLength) {
          cutIndex = i + 1;
          break;
        }
      }
    }
    return arabic.slice(cutIndex).trim();
  })();

  let transliteration = verse.transliteration || "";
  const translitMatch = transliteration.match(
    /^\s*bismill[āa]?h?ir?[\s-]*ra[ḥh]m[āa]nir?[\s-]*ra[ḥh]īm\s*/iu,
  );
  if (translitMatch) {
    transliteration = transliteration.slice(translitMatch[0].length).trim();
  }

  let translation = verse.translation;
  const translationRegex =
    /^\s*dengan\s+nama\s+allah\s+yang\s+maha\s+pengasih\s*,?\s*maha\s+penyayang\s*[.,]?\s*/iu;
  if (typeof translation === "string") {
    translation = translation.replace(translationRegex, "").trim();
  } else if (translation && typeof translation === "object") {
    const id = (translation.id || "").replace(translationRegex, "").trim();
    const text = (translation.text || "").replace(translationRegex, "").trim();
    translation = { ...translation, id, text };
  }

  return {
    ...verse,
    arabic: strippedArabic || arabic,
    transliteration: transliteration || verse.transliteration,
    translation,
  };
}

function getTranslationText(verse) {
  const t = verse?.translation;
  if (!t) return "";
  if (typeof t === "string") return t;
  return t.id || t.text || "";
}

function VerseItem({
  verse,
  active,
  playing,
  onPlay,
  onPrint,
  printTarget,
  settings,
  highlighted,
  suppressAnimation,
}) {
  const isPrintTarget = printTarget === verse.global_number;
  const isPrintAll = printTarget === "reading";
  const hiddenInPrint = !isPrintTarget && !isPrintAll;

  const showTransliteration = settings?.showTransliteration ?? true;
  const showTranslation = settings?.showTranslation ?? true;

  const translation = getTranslationText(verse);

  return (
    <article
      id={`ayah-${verse.global_number}`}
      data-ayah-card
      data-verse-number={verse.number}
      className={`ayah-card rounded-xl border bg-white px-3 py-3 sm:px-4 print:border-0 print:bg-white print:px-0 print:py-2 dark:bg-stone-900 ${
        suppressAnimation ? "no-anim" : ""
      } ${
        highlighted
          ? "border-amber-300 bg-amber-50/60 dark:border-amber-600 dark:bg-amber-950/30"
          : active
            ? "border-emerald-300 bg-emerald-50/40 dark:border-emerald-700 dark:bg-emerald-950/40"
            : "border-stone-200 dark:border-stone-800"
      } ${hiddenInPrint ? "print:hidden" : ""}`}
    >
      <div className="mb-2 flex items-center justify-between gap-2 print:hidden">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
          <span className="h-1 w-1 rounded-full bg-emerald-600 dark:bg-emerald-400" />
          {verse.surah?.name || ""}
          {verse.surah?.name ? " · " : ""}
          Ayat {verse.number}
        </span>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            aria-label={playing ? "Jeda" : "Putar ayat"}
            onClick={onPlay}
            className="flex h-7 w-7 items-center justify-center rounded-md text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
          >
            {playing ? (
              <Pause size={13} fill="currentColor" />
            ) : (
              <Play size={13} fill="currentColor" />
            )}
          </button>
          <button
            type="button"
            aria-label="Cetak ayat ini"
            onClick={() => onPrint(verse)}
            className="flex h-7 w-7 items-center justify-center rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
          >
            <Printer size={13} />
          </button>
        </div>
      </div>

      <p
        lang="ar"
        dir="rtl"
        className="text-stone-900 dark:text-stone-100"
        style={{
          ...ARABIC_TEXT_STYLE,
          fontSize: "var(--arabic-size, 24px)",
          lineHeight: 2,
        }}
      >
        {verse.arabic}
      </p>

      {showTransliteration && verse.transliteration && (
        <p className="mt-2 text-[11px] italic leading-relaxed text-stone-500 print:mt-1 dark:text-stone-400">
          {verse.transliteration}
        </p>
      )}

      {showTranslation && translation && (
        <p
          className="mt-2 leading-relaxed text-stone-700 print:mt-1 dark:text-stone-300"
          style={{ fontSize: "var(--translation-size, 14px)" }}
        >
          {translation}
        </p>
      )}
    </article>
  );
}

function ResultItem({ result, onOpen, onPlay, isPlaying, settings }) {
  const showTransliteration = settings?.showTransliteration ?? true;
  const showTranslation = settings?.showTranslation ?? true;
  const translation = getTranslationText(result);

  return (
    <article
      data-ayah-card
      className="ayah-card rounded-xl border border-stone-200 bg-white px-3 py-3 hover:border-emerald-300 sm:px-4 print:border-0 print:px-0 print:py-2 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-emerald-700"
    >
      <div className="mb-1.5 flex items-center justify-between gap-2 print:hidden">
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300 dark:hover:bg-emerald-900"
        >
          {result.surah?.name || result.surah_name || "Ayat"} · Ayat{" "}
          {result.number}
        </button>
        <button
          type="button"
          aria-label={isPlaying ? "Jeda" : "Putar ayat"}
          onClick={onPlay}
          className="flex h-7 w-7 items-center justify-center rounded-md text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
        >
          {isPlaying ? (
            <Pause size={13} fill="currentColor" />
          ) : (
            <Play size={13} fill="currentColor" />
          )}
        </button>
      </div>
      <p
        lang="ar"
        dir="rtl"
        className="text-stone-900 dark:text-stone-100"
        style={{
          ...ARABIC_TEXT_STYLE,
          fontSize: "var(--arabic-size, 24px)",
          lineHeight: 2,
        }}
      >
        {result.arabic}
      </p>
      {showTransliteration && result.transliteration && (
        <p className="mt-2 text-[11px] italic leading-relaxed text-stone-500 dark:text-stone-400">
          {result.transliteration}
        </p>
      )}
      {showTranslation && translation && (
        <p
          className="mt-2 leading-relaxed text-stone-700 dark:text-stone-300"
          style={{ fontSize: "var(--translation-size, 14px)" }}
        >
          {translation}
        </p>
      )}
    </article>
  );
}

export default function ReadPage({
  data,
  printTarget,
  printVerse,
  printReading,
  searchText,
  settings,
}) {
  const {
    activeSurah,
    verses,
    selectedJuz,
    searchResults,
    loading,
    error,
    loadSurah,
    loadJuz,
  } = data;
  const { currentTrack, isPlaying, toggleVerse, playQueue, endedNaturally } =
    usePlayer();
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();
  const [highlightedVerse, setHighlightedVerse] = useState(null);
  const [suppressAnimation, setSuppressAnimation] = useState(false);
  const highlightTimerRef = useRef(null);
  const suppressTimerRef = useRef(null);
  const scrollRafRef = useRef(null);
  const scrollKeyRef = useRef(null);

  useEffect(() => {
    if (params.type === "surah" && params.number) {
      loadSurah(Number(params.number));
    } else if (params.type === "juz" && params.number) {
      loadJuz(Number(params.number));
    }
  }, [params.type, params.number, loadSurah, loadJuz]);

  useEffect(() => {
    if (!endedNaturally || selectedJuz) return;
    if (!activeSurah) return;
    const currentNumber = Number(activeSurah.number);
    if (currentNumber < 114) {
      navigate(`/read/surah/${currentNumber + 1}`);
    }
  }, [endedNaturally, selectedJuz, activeSurah, navigate]);

  useEffect(() => {
    if (!endedNaturally) return;
    if (selectedJuz) return;
    if (!verses.length) return;
    window.setTimeout(() => playQueue(verses, 0), 400);
  }, [endedNaturally, selectedJuz, verses, playQueue]);

  const surahNumber = selectedJuz ? null : Number(activeSurah?.number);

  const displayVerses = useMemo(() => {
    if (!verses.length) return verses;
    if (selectedJuz) return verses;
    if (surahNumber === 1) return verses;
    return verses.map((verse, index) => {
      const isFirst = index === 0 || Number(verse.number) === 1;
      return isFirst ? stripBasmalah(verse) : verse;
    });
  }, [verses, selectedJuz, surahNumber]);

  useEffect(() => {
    const targetVerse = location.state?.verseNumber;
    const targetGlobal = location.state?.globalNumber;
    if (!targetVerse && !targetGlobal) return;
    if (loading) return;
    if (!displayVerses.length) return;

    const navKey =
      location.key || `${location.pathname}|${targetVerse}|${targetGlobal}`;
    if (scrollKeyRef.current === navKey) return;

    let match = null;
    if (targetGlobal) {
      match = displayVerses.find(
        (v) => Number(v.global_number) === Number(targetGlobal),
      );
    }
    if (!match && targetVerse) {
      match = displayVerses.find(
        (v) => Number(v.number) === Number(targetVerse),
      );
    }
    if (!match) return;

    scrollKeyRef.current = navKey;

    setSuppressAnimation(true);
    if (suppressTimerRef.current) clearTimeout(suppressTimerRef.current);
    suppressTimerRef.current = window.setTimeout(() => {
      setSuppressAnimation(false);
    }, 1200);

    setHighlightedVerse(match.global_number);
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedVerse(null);
    }, 4000);

    if (scrollRafRef.current) {
      cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = null;
    }

    const targetId = `ayah-${match.global_number}`;
    const startTime = performance.now();
    const maxWait = 3000;

    const tryScroll = () => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        scrollRafRef.current = null;
        return;
      }
      if (performance.now() - startTime < maxWait) {
        scrollRafRef.current = requestAnimationFrame(tryScroll);
      }
    };

    scrollRafRef.current = requestAnimationFrame(tryScroll);
  }, [location.key, location.state, loading, displayVerses]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      if (suppressTimerRef.current) clearTimeout(suppressTimerRef.current);
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    };
  }, []);

  const showBismillah =
    !searchResults && !selectedJuz && surahNumber && surahNumber !== 1;

  const currentKey = currentTrack?.global_number;
  const listCount = searchResults ? searchResults.length : displayVerses.length;

  const gotoVerse = async (target) => {
    const surahNumberTarget = target.surah_number || target.surah?.number;
    if (surahNumberTarget) {
      navigate(`/read/surah/${surahNumberTarget}`, {
        state: {
          verseNumber: target.number,
          globalNumber: target.global_number,
        },
      });
    }
  };

  const goPrevSurah = () => {
    if (!activeSurah || selectedJuz) return;
    if (activeSurah.number > 1)
      navigate(`/read/surah/${activeSurah.number - 1}`);
  };

  const goNextSurah = () => {
    if (!activeSurah || selectedJuz) return;
    if (activeSurah.number < 114)
      navigate(`/read/surah/${activeSurah.number + 1}`);
  };

  const goBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  const showSurahNav = !searchResults && !selectedJuz && !!activeSurah;

  return (
    <main
      className="mx-auto w-full max-w-3xl px-4 pb-4 pt-4 sm:px-6 sm:pt-6 lg:px-8 print:max-w-none print:px-0 print:pt-0"
      id="print-area"
    >
      <style>{`
        .ayah-card {
          animation: ayahIn 350ms ease-out both;
        }
        .ayah-card.no-anim {
          animation: none !important;
          opacity: 1 !important;
          transform: none !important;
        }
        @keyframes ayahIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media print {
          .ayah-card {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}</style>

      {searchResults !== null ? (
        <section>
          <div className="mb-3 flex items-center justify-between gap-2 print:hidden">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-600 ring-1 ring-stone-200 transition-colors duration-150 hover:bg-stone-50 hover:text-stone-900 dark:bg-stone-900 dark:text-stone-400 dark:ring-stone-800 dark:hover:bg-stone-800 dark:hover:text-stone-100"
            >
              <ArrowLeft size={13} /> Kembali
            </button>
            <button
              type="button"
              onClick={() => playQueue(searchResults, 0)}
              disabled={!searchResults.length}
              aria-label="Putar semua hasil"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors duration-150 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-700 dark:hover:bg-emerald-600"
            >
              <Play size={12} fill="currentColor" /> Putar
            </button>
          </div>

          <header className="mb-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-400">
              Hasil pencarian
            </span>
            <h1 className="mt-0.5 text-lg font-bold tracking-tight text-stone-900 sm:text-xl dark:text-stone-100">
              “{searchText}”
            </h1>
            <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
              {searchResults.length} ayat ditemukan
            </p>
          </header>

          <div className="flex flex-col gap-2">
            {searchResults.map((result) => (
              <ResultItem
                key={result.global_number}
                result={result}
                onOpen={() => gotoVerse(result)}
                onPlay={() => toggleVerse(result, searchResults)}
                isPlaying={currentKey === result.global_number && isPlaying}
                settings={settings}
              />
            ))}
          </div>

          {searchResults.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-emerald-100 bg-stone-50 py-10 text-center print:hidden dark:border-emerald-900 dark:bg-stone-900">
              <Search
                size={20}
                className="text-emerald-700 dark:text-emerald-400"
              />
              <h3 className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                Belum ada ayat yang cocok
              </h3>
              <p className="max-w-xs px-4 text-[11px] text-stone-500 dark:text-stone-400">
                Coba kata lain, bisa dalam bahasa Arab, transliterasi, atau
                terjemahan.
              </p>
            </div>
          )}
        </section>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between gap-2 print:hidden">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-stone-600 ring-1 ring-stone-200 transition-colors duration-150 hover:bg-stone-50 hover:text-stone-900 dark:bg-stone-900 dark:text-stone-400 dark:ring-stone-800 dark:hover:bg-stone-800 dark:hover:text-stone-100"
            >
              <ArrowLeft size={13} /> Kembali
            </button>
            <button
              type="button"
              onClick={() => playQueue(displayVerses, 0)}
              disabled={!displayVerses.length}
              aria-label="Putar surah"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors duration-150 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-700 dark:hover:bg-emerald-600"
            >
              <Play size={12} fill="currentColor" /> Putar
            </button>
          </div>

          <section className="relative overflow-hidden rounded-xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-white p-4 sm:p-5 print:border-0 print:bg-white print:p-0 print:shadow-none dark:border-emerald-900 dark:from-stone-800 dark:via-stone-900 dark:to-stone-900">
            <div className="relative flex items-start justify-between gap-3 sm:gap-4">
              <div className="min-w-0 flex-1 pt-1.5 sm:pt-2">
                <h1 className="truncate text-xl font-bold tracking-tight text-stone-900 sm:text-2xl print:mt-0 print:text-lg print:whitespace-normal dark:text-stone-100">
                  {activeSurah?.name || "Al-Faatiha"}
                </h1>
                <p className="mt-1 text-xs text-stone-500 print:hidden dark:text-stone-400">
                  {selectedJuz
                    ? "Bagian dalam Al-Qur’an"
                    : activeSurah?.meaning || "Pembukaan"}
                </p>
                <div className="mt-2 flex items-center gap-2 text-[11px] text-stone-500 print:hidden dark:text-stone-400">
                  <span>
                    {selectedJuz
                      ? `Juz ${selectedJuz}`
                      : activeSurah?.revelation || "Makkiyah"}
                  </span>
                  <span className="text-stone-300 dark:text-stone-700">·</span>
                  <span>{activeSurah?.total_verses || 7} ayat</span>
                </div>
              </div>

              <div className="flex shrink-0 items-end pt-1.5 sm:pt-2 print:hidden">
                <div
                  lang="ar"
                  dir="rtl"
                  className="text-xl leading-none text-emerald-800 sm:text-2xl dark:text-emerald-400"
                  style={ARABIC_TEXT_STYLE}
                >
                  {activeSurah?.name_arabic || "سُورَةُ ٱلْفَاتِحَةِ"}
                </div>
              </div>
            </div>
          </section>

          {showBismillah && (
            <div
              lang="ar"
              dir="rtl"
              className="mt-3 text-center text-lg leading-relaxed text-emerald-800 sm:text-xl print:mt-2 print:text-base dark:text-emerald-400"
              style={ARABIC_TEXT_STYLE}
            >
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </div>
          )}

          <div className="mt-4 mb-2 flex items-center justify-between gap-2 print:hidden">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[10px] font-medium text-stone-500 ring-1 ring-stone-200 dark:bg-stone-900 dark:text-stone-400 dark:ring-stone-800">
                <ListMusic size={12} /> {loading ? "Memuat…" : `${listCount} ayat`}
              </span>
              <button
                type="button"
                onClick={printReading}
                disabled={loading || !verses.length}
                aria-label="Export PDF surah ini"
                title="Export PDF"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-stone-800 dark:text-stone-400 dark:hover:bg-stone-700 dark:hover:text-stone-100"
              >
                <FileDown size={15} />
              </button>
            </div>

            {showSurahNav && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={goPrevSurah}
                  disabled={activeSurah.number <= 1}
                  aria-label="Surah sebelumnya"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-800 text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-stone-300 dark:bg-emerald-700 dark:hover:bg-emerald-600 dark:disabled:bg-stone-700"
                >
                  <ChevronLeft size={15} />
                </button>
                <span className="min-w-[44px] px-1 text-center text-[10px] font-medium text-stone-500 dark:text-stone-400">
                  {activeSurah.number}/114
                </span>
                <button
                  type="button"
                  onClick={goNextSurah}
                  disabled={activeSurah.number >= 114}
                  aria-label="Surah berikutnya"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-800 text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-stone-300 dark:bg-emerald-700 dark:hover:bg-emerald-600 dark:disabled:bg-stone-700"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            )}
          </div>

          {loading && (
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-emerald-100 bg-stone-50 py-10 text-stone-500 print:hidden dark:border-emerald-900 dark:bg-stone-900 dark:text-stone-400">
              <LoaderCircle
                size={20}
                className="animate-spin text-emerald-700 dark:text-emerald-400"
              />
              <span className="text-[11px] font-medium">Mengambil ayat…</span>
            </div>
          )}

          {!loading && error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-100 bg-stone-50 p-3 print:hidden dark:border-emerald-900 dark:bg-stone-900">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                <CircleHelp size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <strong className="block text-xs font-semibold text-stone-900 dark:text-stone-100">
                  Ayat belum bisa dimuat
                </strong>
                <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                  {error}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    selectedJuz
                      ? loadJuz(selectedJuz)
                      : loadSurah(activeSurah?.number || DEFAULT_SURAH)
                  }
                  className="mt-2 inline-flex items-center rounded-lg bg-emerald-800 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                >
                  Coba lagi
                </button>
              </div>
            </div>
          )}

          {!loading && !error && displayVerses.length > 0 && (
            <div className="flex flex-col gap-2 print:gap-1">
              {displayVerses.map((verse) => (
                <VerseItem
                  key={`${verse.global_number}-${verse.number}`}
                  verse={verse}
                  active={currentKey === verse.global_number}
                  highlighted={
                    highlightedVerse !== null &&
                    Number(highlightedVerse) === Number(verse.global_number)
                  }
                  suppressAnimation={suppressAnimation}
                  playing={currentKey === verse.global_number && isPlaying}
                  onPlay={() => toggleVerse(verse, displayVerses)}
                  onPrint={printVerse}
                  printTarget={printTarget}
                  settings={settings}
                />
              ))}
            </div>
          )}

          {!loading && !error && displayVerses.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-emerald-100 bg-stone-50 py-10 text-center print:hidden dark:border-emerald-900 dark:bg-stone-900">
              <BookOpen
                size={20}
                className="text-emerald-700 dark:text-emerald-400"
              />
              <h3 className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                Ayat belum tersedia
              </h3>
              <p className="max-w-xs px-4 text-[11px] text-stone-500 dark:text-stone-400">
                Periksa koneksi lalu muat ulang.
              </p>
            </div>
          )}
        </>
      )}
    </main>
  );
}
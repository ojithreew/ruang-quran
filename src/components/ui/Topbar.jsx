import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Github, Menu, Search, X, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  QURAN_API as API,
  getJson,
  parseVerseReference,
  findSurahMatch,
  normalizeSearchText,
} from "../../lib/quran.js";

const NUMBER_WORDS = {
  nol: 0, kosong: 0, satu: 1, kesatu: 1, first: 1, one: 1,
  dua: 2, kedua: 2, two: 2, tiga: 3, ketiga: 3, three: 3,
  empat: 4, keempat: 4, four: 4, lima: 5, kelima: 5, five: 5,
  enam: 6, keenam: 6, six: 6, tujuh: 7, ketujuh: 7, seven: 7,
  delapan: 8, kedelapan: 8, eight: 8, sembilan: 9, kesembilan: 9, nine: 9,
  sepuluh: 10, kesepuluh: 10, ten: 10, sebelas: 11, eleven: 11,
  "dua belas": 12, twelve: 12, "tiga belas": 13, thirteen: 13,
  "empat belas": 14, fourteen: 14, "lima belas": 15, fifteen: 15,
  "enam belas": 16, sixteen: 16, "tujuh belas": 17, seventeen: 17,
  "delapan belas": 18, eighteen: 18, "sembilan belas": 19, nineteen: 19,
  dua_puluh: 20, twenty: 20, "dua puluh satu": 21, twentyone: 21,
  "dua puluh dua": 22, twentytwo: 22, "dua puluh tiga": 23, twentythree: 23,
  "dua puluh empat": 24, twentyfour: 24, "dua puluh lima": 25, twentyfive: 25,
  "dua puluh enam": 26, twentysix: 26, "dua puluh tujuh": 27, twentyseven: 27,
  "dua puluh delapan": 28, twentyeight: 28, "dua puluh sembilan": 29, twentynine: 29,
  tiga_puluh: 30, thirty: 30, "tiga puluh satu": 31, thirtyone: 31,
  "tiga puluh dua": 32, thirtytwo: 32, "tiga puluh tiga": 33, thirtythree: 33,
  "tiga puluh empat": 34, thirtyfour: 34, "tiga puluh lima": 35, thirtyfive: 35,
  "tiga puluh enam": 36, thirtysix: 36, "tiga puluh tujuh": 37, thirtyseven: 37,
  "tiga puluh delapan": 38, thirtyeight: 38, "tiga puluh sembilan": 39, thirtynine: 39,
  empat_puluh: 40, forty: 40, "empat puluh satu": 41, fortyone: 41,
  "empat puluh dua": 42, fortytwo: 42, "empat puluh tiga": 43, fortythree: 43,
  "empat puluh empat": 44, fortyfour: 44, "empat puluh lima": 45, fortyfive: 45,
  "empat puluh enam": 46, fortysix: 46, "empat puluh tujuh": 47, fortyseven: 47,
  "empat puluh delapan": 48, fortyeight: 48, "empat puluh sembilan": 49, fortynine: 49,
  lima_puluh: 50, fifty: 50, "lima puluh satu": 51, fiftyone: 51,
  "lima puluh dua": 52, fiftytwo: 52, "lima puluh tiga": 53, fiftythree: 53,
  "lima puluh empat": 54, fiftyfour: 54, "lima puluh lima": 55, fiftyfive: 55,
  "lima puluh enam": 56, fiftysix: 56, "lima puluh tujuh": 57, fiftyseven: 57,
  "lima puluh delapan": 58, fiftyeight: 58, "lima puluh sembilan": 59, fiftynine: 59,
  enam_puluh: 60, sixty: 60, "enam puluh satu": 61, sixtyone: 61,
  "enam puluh dua": 62, sixtytwo: 62, "enam puluh tiga": 63, sixtythree: 63,
  "enam puluh empat": 64, sixtyfour: 64, "enam puluh lima": 65, sixtyfive: 65,
  "enam puluh enam": 66, sixtysix: 66, "enam puluh tujuh": 67, sixtyseven: 67,
  "enam puluh delapan": 68, sixtyeight: 68, "enam puluh sembilan": 69, sixtynine: 69,
  tujuh_puluh: 70, seventy: 70, "tujuh puluh satu": 71, seventyone: 71,
  "tujuh puluh dua": 72, seventytwo: 72, "tujuh puluh tiga": 73, seventythree: 73,
  "tujuh puluh empat": 74, seventyfour: 74, "tujuh puluh lima": 75, seventyfive: 75,
  "tujuh puluh enam": 76, seventysix: 76, "tujuh puluh tujuh": 77, seventyseven: 77,
  "tujuh puluh delapan": 78, seventyeight: 78, "tujuh puluh sembilan": 79, seventynine: 79,
  delapan_puluh: 80, eighty: 80, "delapan puluh satu": 81, eightyone: 81,
  "delapan puluh dua": 82, eightytwo: 82, "delapan puluh tiga": 83, eightythree: 83,
  "delapan puluh empat": 84, eightyfour: 84, "delapan puluh lima": 85, eightyfive: 85,
  "delapan puluh enam": 86, eightysix: 86, "delapan puluh tujuh": 87, eightyseven: 87,
  "delapan puluh delapan": 88, eightyeight: 88, "delapan puluh sembilan": 89, eightynine: 89,
  sembilan_puluh: 90, ninety: 90, "sembilan puluh satu": 91, ninetyone: 91,
  "sembilan puluh dua": 92, ninetytwo: 92, "sembilan puluh tiga": 93, ninetythree: 93,
  "sembilan puluh empat": 94, ninetyfour: 94, "sembilan puluh lima": 95, ninetyfive: 95,
  "sembilan puluh enam": 96, ninetysix: 96, "sembilan puluh tujuh": 97, ninetyseven: 97,
  "sembilan puluh delapan": 98, ninetyeight: 98, "sembilan puluh sembilan": 99, ninetynine: 99,
  seratus: 100, hundred: 100,
};

function parseWordNumber(text) {
  const t = text.trim().toLowerCase();
  if (!t) return null;
  if (/^\d+$/.test(t)) return Number(t);
  if (NUMBER_WORDS[t] !== undefined) return NUMBER_WORDS[t];
  const snake = t.replace(/\s+/g, "_");
  if (NUMBER_WORDS[snake] !== undefined) return NUMBER_WORDS[snake];
  return null;
}

function buildReferenceFromQuery(query, surahList) {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const direct = parseVerseReference(q, surahList);
  if (direct) return direct;
  const patterns = [
    /(?:surat|surah|suroh|sura)\s+([a-z\u0600-\u06ff0-9\s]+?)\s+ayat\s+([a-z0-9\s]+)$/,
    /(?:surat|surah|suroh|sura)\s+([0-9]+)\s+ayat\s+([0-9]+)$/,
    /(?:surat|surah|suroh|sura)\s+([0-9]+)[\s:.,]+([0-9]+)$/,
    /(?:ayat|ayah)\s+([a-z0-9\s]+)\s+(?:dari|di|pada)\s+(?:surat|surah|suroh|sura)\s+([a-z\u0600-\u06ff0-9\s]+)$/,
  ];
  for (const pattern of patterns) {
    const match = q.match(pattern);
    if (!match) continue;
    let surahPart = match[1]?.trim();
    let versePart = match[2]?.trim();
    if (/(?:ayat|ayah)/.test(pattern.source)) {
      const tmp = surahPart;
      surahPart = versePart;
      versePart = tmp;
    }
    let surahNumber = null;
    const surahByName = findSurahMatch(surahPart, surahList);
    if (surahByName) surahNumber = Number(surahByName.number);
    else {
      const surahWord = parseWordNumber(surahPart);
      if (surahWord && surahWord >= 1 && surahWord <= 114)
        surahNumber = surahWord;
    }
    const verseNumber = parseWordNumber(versePart);
    if (surahNumber && verseNumber && verseNumber >= 1) {
      return { surahNumber, verseNumber };
    }
  }
  return null;
}

function findCloseSurahMatches(query, surahList, max = 5) {
  const q = normalizeSearchText(query);
  if (!q) return [];
  const results = [];
  for (const surah of surahList) {
    const candidates = [surah.name, surah.name_arabic, surah.meaning]
      .filter(Boolean)
      .map((v) => normalizeSearchText(v));
    for (const cand of candidates) {
      if (!cand) continue;
      const contains = cand.includes(q) || q.includes(cand);
      const starts = cand.startsWith(q) || q.startsWith(cand);
      const same = cand === q;
      if (same || starts || contains) {
        results.push({ surah, score: same ? 100 : starts ? 80 : 50 });
        break;
      }
    }
  }
  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map((r) => r.surah);
}

function HighlightMatch({ text, query }) {
  if (!text) return null;
  const q = query.trim();
  if (!q) return <>{text}</>;
  const normalizedQuery = normalizeSearchText(q);
  if (!normalizedQuery) return <>{text}</>;
  const lower = text.toLowerCase();
  const qLower = q.toLowerCase();
  const directIndex = lower.indexOf(qLower);
  if (directIndex >= 0) {
    return (
      <>
        {text.slice(0, directIndex)}
        <mark className="rounded bg-emerald-200 px-0.5 text-emerald-900 dark:bg-emerald-800 dark:text-emerald-100">
          {text.slice(directIndex, directIndex + q.length)}
        </mark>
        {text.slice(directIndex + q.length)}
      </>
    );
  }
  const letters = Array.from(text);
  const normPositions = [];
  letters.forEach((ch, idx) => {
    const n = normalizeSearchText(ch);
    if (n) {
      for (let k = 0; k < n.length; k += 1) {
        normPositions.push({ idx, ch });
      }
    }
  });
  const normText = normPositions.map((p) => p.ch).join("").toLowerCase();
  const nIdx = normText.indexOf(normalizedQuery);
  if (nIdx < 0) return <>{text}</>;
  const startCharIdx = normPositions[nIdx]?.idx;
  const endCharIdx =
    normPositions[nIdx + normalizedQuery.length - 1]?.idx ?? startCharIdx;
  if (startCharIdx === undefined) return <>{text}</>;
  return (
    <>
      {letters.slice(0, startCharIdx).join("")}
      <mark className="rounded bg-emerald-200 px-0.5 text-emerald-900 dark:bg-emerald-800 dark:text-emerald-100">
        {letters.slice(startCharIdx, endCharIdx + 1).join("")}
      </mark>
      {letters.slice(endCharIdx + 1).join("")}
    </>
  );
}

function IosGearIcon({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

export default function Topbar({
  searchText,
  onSearchTextChange,
  onClearSearch,
  onResetHome,
  onOpenMenu,
  onOpenSettings,
  surahs = [],
  onPickSurah,
  onPickResult,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [liveReference, setLiveReference] = useState(null);
  const [referenceDetail, setReferenceDetail] = useState(null);
  const [liveSurahs, setLiveSurahs] = useState(null);
  const [liveResults, setLiveResults] = useState(null);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState("");
  const [surahList, setSurahList] = useState(surahs);
  const inputRef = useRef(null);
  const tickingRef = useRef(false);
  const debounceRef = useRef(null);
  const surahsFetchedRef = useRef(false);

  useEffect(() => {
    if (surahs.length && surahs.length !== surahList.length) {
      setSurahList(surahs);
    }
  }, [surahs, surahList.length]);

  useEffect(() => {
    const THRESHOLD = 60;
    const update = () => {
      tickingRef.current = false;
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setScrolled((prev) => {
        if (!prev && y > THRESHOLD) return true;
        if (prev && y <= 4) return false;
        return prev;
      });
    };
    const onScroll = () => {
      if (tickingRef.current) return;
      tickingRef.current = true;
      window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      if (!surahsFetchedRef.current && surahList.length === 0) {
        surahsFetchedRef.current = true;
        getJson(`${API}/surahs?limit=114`)
          .then((res) => setSurahList(res.data || []))
          .catch(() => {});
      }
    } else {
      setQuery("");
      setLiveReference(null);
      setReferenceDetail(null);
      setLiveSurahs(null);
      setLiveResults(null);
      setLiveError("");
      setLiveLoading(false);
    }
  }, [searchOpen, surahList.length]);

  useEffect(() => {
    if (!searchOpen) return;
    const q = query.trim();
    if (!q) {
      setLiveReference(null);
      setReferenceDetail(null);
      setLiveSurahs(null);
      setLiveResults(null);
      setLiveLoading(false);
      setLiveError("");
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    setLiveError("");
    setReferenceDetail(null);

    const reference = buildReferenceFromQuery(q, surahList);
    const surahMatches = findCloseSurahMatches(q, surahList, 5);
    setLiveReference(reference);
    setLiveSurahs(surahMatches);

    setLiveLoading(true);
    setLiveResults(null);

    debounceRef.current = window.setTimeout(async () => {
      try {
        if (reference) {
          const surahRes = await getJson(
            `${API}/surahs/${reference.surahNumber}`,
          );
          const verses = surahRes?.verses || [];
          const verse = verses.find(
            (v) => Number(v.number) === reference.verseNumber,
          );
          setReferenceDetail({
            surahName: surahRes?.name || "",
            surahNameArabic: surahRes?.name_arabic || "",
            verse: verse || null,
          });
        }
        const res = await getJson(
          `${API}/search?q=${encodeURIComponent(q)}&limit=25`,
        );
        setLiveResults(res.data || []);
      } catch (err) {
        setLiveError(err.message || "Pencarian gagal.");
      } finally {
        setLiveLoading(false);
      }
    }, 350);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, searchOpen, surahList]);

  const handleOpenSearch = () => setSearchOpen(true);

  const handleCloseSearch = () => {
    setSearchOpen(false);
    onClearSearch?.();
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    onSearchTextChange?.(value);
  };

  const handlePickSurah = (n, v) => {
    onPickSurah?.(n, v);
    setSearchOpen(false);
    setQuery("");
    setLiveReference(null);
    setReferenceDetail(null);
    setLiveSurahs(null);
    setLiveResults(null);
    onClearSearch?.();
  };

  const handlePickResult = (result) => {
    onPickResult?.(result);
    setSearchOpen(false);
    setQuery("");
    setLiveResults(null);
    onClearSearch?.();
  };

  const hasSurahResults =
    (liveSurahs && liveSurahs.length > 0) || liveReference;
  const hasAyatResults = liveResults && liveResults.length > 0;
  const nothingFound =
    query.trim() &&
    !liveLoading &&
    !liveError &&
    !hasSurahResults &&
    !hasAyatResults;

  return (
    <>
      <header
        className={`sticky top-0 z-30 transition-all duration-300 ease-out print:hidden ${
          scrolled ? "mx-0 mt-0" : "mx-2 mt-2 sm:mx-3 sm:mt-3 lg:mx-4 lg:mt-4"
        }`}
        role="banner"
      >
        <div
          className={`overflow-hidden transition-all duration-300 ease-out ${
            scrolled
              ? "rounded-none border-0 border-b border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-white shadow-sm dark:border-emerald-900 dark:from-stone-800 dark:via-stone-900 dark:to-stone-900"
              : "rounded-xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-white shadow-md shadow-emerald-900/5 dark:border-emerald-900 dark:from-stone-800 dark:via-stone-900 dark:to-stone-900"
          }`}
        >
          <div className="flex h-12 items-center gap-1.5 px-2 sm:h-14 sm:gap-2 sm:px-3 lg:px-4">
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Buka menu utama"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-emerald-700 transition-colors duration-150 hover:bg-stone-100/70 dark:text-emerald-400 dark:hover:bg-stone-800"
            >
              <Menu size={18} />
            </button>

            <Link
              to="/"
              onClick={onResetHome}
              aria-label="Ruang Qur’an, beranda"
              className="flex min-w-0 shrink items-center gap-1 rounded-md px-1 py-1 transition-colors duration-150 hover:bg-stone-100/70 dark:hover:bg-stone-800"
            >
              <span className="truncate text-sm font-bold tracking-tight text-stone-900 sm:text-base dark:text-stone-100">
                ruang
                <span className="text-emerald-700 dark:text-emerald-400">
                  qur’an
                </span>
              </span>
            </Link>

            <div className="flex-1" />

            <a
              href="https://github.com/ojithreew"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub ojithreew"
              title="GitHub ojithreew"
              className="flex h-8 shrink-0 items-center gap-1 rounded-lg px-1.5 text-[11px] font-medium text-stone-600 transition-colors duration-150 hover:bg-stone-100/70 hover:text-stone-900 sm:gap-1.5 sm:px-2 sm:text-xs dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
            >
              <Github size={14} className="sm:hidden" />
              <Github size={15} className="hidden sm:inline" />
              <span>ojithreew</span>
            </a>

            <button
              type="button"
              onClick={handleOpenSearch}
              aria-label="Cari"
              title="Cari"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-stone-500 transition-colors duration-150 hover:bg-stone-100/70 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
            >
              <Search size={16} />
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Pengaturan"
              title="Pengaturan"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-stone-500 transition-colors duration-150 hover:bg-stone-100/70 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
            >
              <IosGearIcon size={16} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {searchOpen && (
          <motion.div
            key="search-popup"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 bg-stone-900/50 print:hidden"
            onClick={handleCloseSearch}
            role="presentation"
          >
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="mx-auto flex h-full w-full max-w-lg flex-col overflow-hidden bg-[#f7f6f1] shadow-2xl dark:bg-stone-950 sm:mt-8 sm:h-[80vh] sm:rounded-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-1.5 border-b border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-white px-2.5 py-2.5 sm:px-3 dark:border-emerald-900 dark:from-stone-800 dark:via-stone-900 dark:to-stone-900">
                <form
                  onSubmit={(e) => e.preventDefault()}
                  className="flex flex-1 items-center gap-1.5 rounded-lg border border-emerald-100 bg-white px-2.5 py-1.5 focus-within:border-emerald-500 dark:border-stone-700 dark:bg-stone-800"
                >
                  <Search
                    size={14}
                    className="shrink-0 text-stone-400 dark:text-stone-500"
                  />
                  <input
                    ref={inputRef}
                    aria-label="Cari surah atau ayat"
                    placeholder="Surah, referensi, atau kata dalam ayat..."
                    value={query}
                    onChange={handleInputChange}
                    className="min-w-0 flex-1 bg-transparent text-xs text-stone-800 outline-none placeholder:text-stone-400 dark:text-stone-100 dark:placeholder:text-stone-500 sm:text-sm"
                  />
                  {query && (
                    <button
                      type="button"
                      aria-label="Hapus pencarian"
                      onClick={() => {
                        setQuery("");
                        onSearchTextChange?.("");
                        setLiveReference(null);
                        setReferenceDetail(null);
                        setLiveSurahs(null);
                        setLiveResults(null);
                      }}
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:text-stone-500 dark:hover:bg-stone-700 dark:hover:text-stone-200"
                    >
                      <X size={12} />
                    </button>
                  )}
                </form>

                <button
                  type="button"
                  onClick={handleCloseSearch}
                  aria-label="Tutup pencarian"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-2.5 py-2.5 sm:px-3">
                {!query && (
                  <div className="py-3 text-center text-[11px] text-stone-500 dark:text-stone-400">
                    <p className="font-medium text-stone-600 dark:text-stone-300">
                      Contoh pencarian
                    </p>
                    <p className="mt-1.5">
                      • Surah: <code>Al-Fatihah</code>,{" "}
                      <code>الفاتحة</code>, <code>1</code>
                    </p>
                    <p className="mt-1">
                      • Referensi: <code>1:12</code>,{" "}
                      <code>surat satu ayat tujuh</code>
                    </p>
                    <p className="mt-1">
                      • Ayat: <code>rahmat</code>, <code>صبر</code>,{" "}
                      <code>Al-Fatihah ayat 3</code>
                    </p>
                  </div>
                )}

                {liveReference && (
                  <div className="mb-2">
                    <span className="mb-1 block px-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                      Referensi
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handlePickSurah(
                          liveReference.surahNumber,
                          liveReference.verseNumber,
                        )
                      }
                      className="flex w-full flex-col gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-left hover:border-emerald-300 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 flex-1 items-center gap-1.5">
                          <span className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                            {referenceDetail?.surahName ||
                              `Surah ${liveReference.surahNumber}`}
                          </span>
                          {referenceDetail?.surahNameArabic && (
                            <span
                              lang="ar"
                              dir="rtl"
                              className="text-sm leading-none text-emerald-800 dark:text-emerald-400"
                              style={{ letterSpacing: 0 }}
                            >
                              {referenceDetail.surahNameArabic}
                            </span>
                          )}
                        </div>
                        <span className="shrink-0 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                          Ayat {liveReference.verseNumber}
                        </span>
                        <ArrowRight
                          size={13}
                          className="shrink-0 text-emerald-700 dark:text-emerald-400"
                        />
                      </div>
                      {referenceDetail?.verse && (
                        <>
                          <p
                            lang="ar"
                            dir="rtl"
                            className="text-sm leading-relaxed text-stone-900 dark:text-stone-100"
                            style={{
                              letterSpacing: 0,
                              lineHeight: 1.7,
                              wordSpacing: 0,
                            }}
                          >
                            {referenceDetail.verse.arabic}
                          </p>
                          <p className="text-[11px] leading-relaxed text-stone-700 dark:text-stone-300">
                            {typeof referenceDetail.verse.translation ===
                            "string"
                              ? referenceDetail.verse.translation
                              : referenceDetail.verse.translation?.id ||
                                referenceDetail.verse.translation?.text ||
                                ""}
                          </p>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {liveSurahs && liveSurahs.length > 0 && (
                  <div className="mb-2">
                    <span className="mb-1 block px-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                      Surah
                    </span>
                    <div className="flex flex-col gap-1">
                      {liveSurahs.map((surah) => (
                        <button
                          key={surah.number}
                          type="button"
                          onClick={() => handlePickSurah(surah.number)}
                          className="flex w-full items-center justify-between gap-2 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-left hover:border-emerald-300 hover:bg-emerald-50/40 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/30"
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-2">
                            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-emerald-800 text-xs font-bold text-white dark:bg-emerald-700">
                              {surah.number}
                            </span>
                            <div className="min-w-0 flex-1">
                              <strong className="block truncate text-xs font-semibold text-stone-900 dark:text-stone-100">
                                <HighlightMatch
                                  text={surah.name}
                                  query={query}
                                />
                              </strong>
                              <span className="mt-0.5 block truncate text-[10px] text-stone-500 dark:text-stone-400">
                                <HighlightMatch
                                  text={surah.meaning || ""}
                                  query={query}
                                />{" "}
                                · {surah.total_verses} ayat
                              </span>
                            </div>
                          </div>
                          <span
                            lang="ar"
                            dir="rtl"
                            className="shrink-0 text-base leading-none text-emerald-800 dark:text-emerald-400"
                            style={{ letterSpacing: 0 }}
                          >
                            <HighlightMatch
                              text={surah.name_arabic || ""}
                              query={query}
                            />
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {liveLoading && (
                  <p className="py-4 text-center text-[11px] text-stone-500 dark:text-stone-400">
                    Mencari…
                  </p>
                )}

                {!liveLoading && liveError && (
                  <p className="py-4 text-center text-[11px] text-red-600 dark:text-red-400">
                    {liveError}
                  </p>
                )}

                {hasAyatResults && (
                  <div>
                    <span className="mb-1 block px-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                      Ayat
                    </span>
                    <div className="flex flex-col gap-1.5">
                      {liveResults.map((result) => (
                        <button
                          key={result.global_number}
                          type="button"
                          onClick={() => handlePickResult(result)}
                          className="rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-left hover:border-emerald-300 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-emerald-700"
                        >
                          <span className="mb-1 inline-flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            {result.surah?.name ||
                              result.surah_name ||
                              "Ayat"}{" "}
                            · Ayat {result.number}
                          </span>
                          <p
                            lang="ar"
                            dir="rtl"
                            className="mt-1 text-base leading-relaxed text-stone-900 dark:text-stone-100"
                            style={{
                              letterSpacing: 0,
                              lineHeight: 1.7,
                              wordSpacing: 0,
                            }}
                          >
                            <HighlightMatch
                              text={result.arabic}
                              query={query}
                            />
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-stone-700 dark:text-stone-300">
                            <HighlightMatch
                              text={
                                typeof result.translation === "string"
                                  ? result.translation
                                  : result.translation?.id ||
                                    result.translation?.text ||
                                    ""
                              }
                              query={query}
                            />
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {nothingFound && (
                  <p className="py-4 text-center text-[11px] text-stone-500 dark:text-stone-400">
                    Tidak ada hasil untuk “{query}”.
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
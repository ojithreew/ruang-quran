import { useCallback, useState } from "react";
import {
  QURAN_API as API,
  getJson,
  findSurahMatch,
  normalizeJuzVerse,
  parseVerseReference,
} from "./quran.js";

export function useQuranData() {
  const [surahs, setSurahs] = useState([]);
  const [activeSurah, setActiveSurah] = useState(null);
  const [verses, setVerses] = useState([]);
  const [selectedJuz, setSelectedJuz] = useState(null);
  const [searchResults, setSearchResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState("");

  const ensureSurahs = useCallback(async () => {
    if (surahs.length) return surahs;
    const list = await getJson(`${API}/surahs?limit=114`);
    const data = list.data || [];
    setSurahs(data);
    return data;
  }, [surahs]);

  const loadSurah = useCallback(async (number) => {
    setLoading(true);
    setError("");
    setSelectedJuz(null);
    try {
      const detail = await getJson(`${API}/surahs/${number}`);
      setActiveSurah(detail);
      setVerses(detail.verses || []);
      setSearchResults(null);
      return detail;
    } catch (err) {
      setError(err.message || "Data Al-Qur’an tidak dapat dimuat.");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadJuz = useCallback(async (number) => {
    setLoading(true);
    setError("");
    setSearchResults(null);
    setSelectedJuz(number);
    try {
      const data = await getJson(`${API}/juz/${number}`);
      const mapped = (data.verses || []).map(normalizeJuzVerse);
      setVerses(mapped);
      setActiveSurah({
        number,
        name: `Juz ${number}`,
        name_arabic: `الجزء ${number}`,
        meaning: `${data.verse_count || mapped.length} ayat`,
        revelation: "Juz",
        total_verses: data.verse_count || mapped.length,
      });
      return mapped;
    } catch (err) {
      setError(err.message || "Data juz tidak dapat dimuat.");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const search = useCallback(
    async (query) => {
      const q = query.trim();
      if (!q) {
        setSearchResults(null);
        return null;
      }
      setSearchLoading(true);
      setError("");
      try {
        const availableSurahs = await ensureSurahs();
        const reference = parseVerseReference(q, availableSurahs);
        if (reference) {
          const detail = await loadSurah(reference.surahNumber);
          return { type: "reference", reference, detail };
        }
        const match = findSurahMatch(q, availableSurahs);
        if (match) {
          await loadSurah(match.number);
          return { type: "surah", match };
        }
        const result = await getJson(
          `${API}/search?q=${encodeURIComponent(q)}&limit=30`,
        );
        setSearchResults(result.data || []);
        return { type: "results", results: result.data || [] };
      } catch (err) {
        setError(err.message || "Pencarian belum berhasil. Coba lagi.");
        return null;
      } finally {
        setSearchLoading(false);
      }
    },
    [ensureSurahs, loadSurah],
  );

  return {
    surahs,
    setSurahs,
    activeSurah,
    verses,
    selectedJuz,
    searchResults,
    setSearchResults,
    loading,
    searchLoading,
    error,
    ensureSurahs,
    loadSurah,
    loadJuz,
    search,
  };
}
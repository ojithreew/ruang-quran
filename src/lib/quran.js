export const QURAN_API = "https://quran-api-jet.vercel.app/api";

export async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Permintaan gagal (${response.status})`);
  return response.json();
}

export function translationText(value) {
  if (typeof value === "string") return value;
  return value?.id || value?.text || "";
}

export function verseAudio(verse) {
  return verse?.audio?.url || verse?.audio_url || "";
}

export function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("id")
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, "")
    .replace(/^(al|as|ar|an|at|az|ad|ash|a)/, "");
}

export function findSurahMatch(query, surahs = []) {
  const target = normalizeSearchText(query);
  if (!target) return null;
  let best = null;
  let bestDistance = Infinity;
  for (const surah of surahs) {
    const candidates = [surah.name, surah.name_arabic, surah.meaning]
      .map(normalizeSearchText)
      .filter(Boolean);
    for (const candidate of candidates) {
      if (
        candidate === target ||
        candidate.startsWith(target) ||
        target.startsWith(candidate)
      )
        return surah;
      const distance = editDistance(target, candidate);
      const allowed =
        target.length < 5 ? 1 : Math.max(2, Math.floor(target.length * 0.28));
      if (distance <= allowed && distance < bestDistance) {
        best = surah;
        bestDistance = distance;
      }
    }
  }
  return best;
}

export function parseVerseReference(query, surahs = []) {
  const value = String(query).trim();
  const fullReference = value.match(
    /^(.*?)[\s:]*(\d{1,3})\s*[:.]\s*(\d{1,3})$/,
  );
  const namedVerse = value.match(/^(.+?)[\s:]+(\d{1,3})$/);
  const name = fullReference?.[1] ?? namedVerse?.[1] ?? "";
  const surahPart = fullReference?.[2] ?? "";
  const versePart = fullReference?.[3] ?? namedVerse?.[2];
  if (!fullReference && !namedVerse) return null;
  const surah = name.trim()
    ? findSurahMatch(name, surahs)
    : surahs.find((item) => Number(item.number) === Number(surahPart));
  const surahNumber = Number(surah?.number || surahPart);
  const verseNumber = Number(versePart);
  if (
    (name.trim() && !surah) ||
    surahNumber < 1 ||
    surahNumber > 114 ||
    verseNumber < 1
  )
    return null;
  if (surah && verseNumber > Number(surah.total_verses)) return null;
  return { surahNumber, verseNumber };
}

function editDistance(left, right) {
  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let row = 1; row <= left.length; row += 1) {
    const current = [row];
    for (let column = 1; column <= right.length; column += 1) {
      current[column] = Math.min(
        current[column - 1] + 1,
        previous[column] + 1,
        previous[column - 1] + (left[row - 1] === right[column - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[right.length];
}

export function normalizeJuzVerse(verse) {
  return {
    ...verse,
    number: verse.number,
    global_number: verse.global_number,
    arabic: verse.arabic,
    transliteration: verse.transliteration,
    translation: { id: verse.translation },
    audio: { url: verse.audio_url, reciter: "Mishary Rashid Alafasy" },
    surah: { number: verse.surah, name: verse.surah_name },
  };
}

export function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${mins}:${secs}`;
}

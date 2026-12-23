export const QURAN_API = "https://quran-api-jet.vercel.app/api";

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Permintaan gagal (${response.status})`);
  return response.json();
}

function pickList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.asmaul_husna)) return payload.asmaul_husna;
  if (Array.isArray(payload?.results)) return payload.results;
  return [];
}

export function normalizeAsma(item) {
  if (!item) return null;
  return {
    id: item.id ?? null,
    slug: item.slug || "",
    title: item.title || "",
    arabic: item.arabic || "",
    latin: item.latin || item.title || "",
    translation: item.translation || "",
    audio_url: item.audio_url || "",
    source: item.source || "",
  };
}

export async function fetchAsmaulHusna() {
  const payload = await getJson(`${QURAN_API}/asmaul-husna`);
  return pickList(payload).map(normalizeAsma).filter(Boolean);
}

export function searchAsma(list, query) {
  const q = String(query || "").toLocaleLowerCase("id").trim();
  if (!q) return list;
  return list.filter((item) =>
    `${item.title} ${item.latin} ${item.translation} ${item.arabic} ${item.slug}`
      .toLocaleLowerCase("id")
      .includes(q),
  );
}

export function stripAsmaSource(source) {
  return String(source || "")
    .replace(/\s*https?:\/\/\S+/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s*;\s*$/, "")
    .trim();
}
export const QURAN_API = "https://quran-api-jet.vercel.app/api";

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Permintaan gagal (${response.status})`);
  return response.json();
}

function pickList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.kisahnabi)) return payload.kisahnabi;
  if (Array.isArray(payload?.results)) return payload.results;
  return [];
}

export function normalizeKisahNabi(item) {
  if (!item) return null;
  return {
    id: item.id ?? null,
    slug: item.slug || "",
    title: item.title || "",
    arabic: item.arabic || "",
    era: item.era || "",
    location: item.location || "",
    summary: item.summary || "",
    story: item.story || "",
    lessons: Array.isArray(item.lessons) ? item.lessons : [],
    quran_references: Array.isArray(item.quran_references)
      ? item.quran_references
      : [],
    source: item.source || "",
  };
}

export async function fetchKisahNabi() {
  const payload = await getJson(`${QURAN_API}/kisahnabi`);
  return pickList(payload).map(normalizeKisahNabi).filter(Boolean);
}

export function searchKisahNabi(list, query) {
  const q = String(query || "").toLocaleLowerCase("id").trim();
  if (!q) return list;
  return list.filter((item) =>
    `${item.title} ${item.arabic} ${item.era} ${item.location} ${item.summary}`
      .toLocaleLowerCase("id")
      .includes(q),
  );
}

export function stripKisahSource(source) {
  return String(source || "")
    .replace(/\s*https?:\/\/\S+/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s*;\s*$/, "")
    .trim();
}
export const QURAN_API = "https://quran-api-jet.vercel.app/api";

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Permintaan gagal (${response.status})`);
  return response.json();
}

function pickList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.doa)) return payload.doa;
  if (Array.isArray(payload?.results)) return payload.results;
  return [];
}

const NON_DOA_TITLE_WORDS = [
  "zikir", "dzikir", "tasbih", "tahlil", "takbir", "talbiah",
  "talbiyah", "tawaf", "sa'i", "sai", "sujud tilawah", "tasyahud",
  "salawat", "selawat", "sholawat", "azan", "adzan", "iqamah",
  "wudhu", "istinja", "melontar jamarat", "jamarat", "ihram",
  "kurban", "haji", "umrah", "melihat hilal", "hilal",
  "keutamaan", "fadilah", "fadhilah", "amalan", "riwayat",
  "cara nabi", "menghitung", "hitungan", "bacaan salat",
  "bacaan sholat", "bacaan wudhu", "bacaan tayamum",
  "doa iftitah", "iftitah", "qunut", "rukuk", "sujud",
  "duduk antara", "tahiyat", "salam", "takbiratul",
  "niat salat", "niat sholat", "niat wudhu", "niat puasa",
  "niat mandi", "niat zakat", "niat kurban", "niat haji",
  "niat umrah", "niat nikah", "niat talak", "niat rujuk",
  "ayat al-qur'an", "ayat al quran", "ayat kursi",
];

const NON_DOA_CATEGORY_WORDS = [
  "zikir", "dzikir", "amalan", "ayat al-qur'an", "ayat al quran",
  "azan", "adzan", "salat", "sholat", "wudhu", "tawaf", "sa'i",
  "sai", "sujud tilawah", "tasyahud", "takbir", "talbiah",
  "salawat", "selawat", "sholawat", "kurban", "haji", "umrah",
  "melontar jamarat", "melihat hilal", "jenazah", "pemakaman",
  "takziah", "ziarah kubur", "keutamaan", "riwayat", "waswas",
  "menolak pertanda buruk", "balasan kasih", "ucapan balasan",
  "ucapan terima kasih",
];

function isNonDoa(item) {
  const title = String(item?.title || "").toLocaleLowerCase("id");
  const cat = String(item?.category || "").toLocaleLowerCase("id");
  for (const w of NON_DOA_TITLE_WORDS) {
    if (title.includes(w)) return true;
  }
  for (const w of NON_DOA_CATEGORY_WORDS) {
    if (cat.includes(w)) return true;
  }
  return false;
}

export const CATEGORY_GROUPS = [
  {
    label: "Doa Harian",
    keys: [
      "makan", "minum", "tidur", "bangun", "bangun tidur", "pakaian",
      "berpakaian", "toilet", "wc", "kamar mandi", "bersuci",
      "memasuki tempat", "keluar rumah", "masuk rumah", "keluar masjid",
      "masuk masjid", "kamar", "cermin", "hujan", "angin", "guntur",
      "cuaca", "alam", "pagi", "sore", "petang", "malam",
    ],
  },
  {
    label: "Doa Ibadah",
    keys: [
      "masjid", "ibadah", "salat", "sholat", "puasa", "berbuka puasa",
      "sahur", "lailatul qadar", "qiyamul lail", "tarawih", "witir",
      "sujud", "tilawah", "khatam qur'an", "khatam quran",
    ],
  },
  {
    label: "Doa Perlindungan",
    keys: [
      "perlindungan", "perlindungan dari dajjal", "waswas",
      "menolak pertanda buruk", "godaan", "setan", "syaitan",
      "mimpi buruk", "bencana", "malapetaka",
    ],
  },
  {
    label: "Doa Kesehatan",
    keys: [
      "kesehatan", "sakit", "penyakit", "kesembuhan", "kesusahan",
      "kesulitan", "kecemasan", "musibah", "bencana", "ujian hidup",
      "kegelisahan", "kesedihan", "kebingungan",
    ],
  },
  {
    label: "Doa Rezeki & Urusan",
    keys: [
      "rezeki", "urusan", "pekerjaan", "utang", "hutang", "pasar",
      "menghadapi musuh", "kesuksesan", "kemudahan", "kelancaran",
    ],
  },
  {
    label: "Doa Keluarga",
    keys: [
      "keluarga", "rumah", "rumah tangga", "anak", "kelahiran",
      "pendidikan", "pernikahan", "nikah", "kehidupan suami istri",
      "orang tua", "ibu bapak", "anak anak", "keturunan",
    ],
  },
  {
    label: "Doa Perjalanan",
    keys: [
      "perjalanan", "safar", "bepergian", "kendaraan", "naik kendaraan",
      "berkendara", "kapal", "pesawat",
    ],
  },
  {
    label: "Doa Taubat & Syukur",
    keys: [
      "taubat", "tobat", "istigfar", "istighfar", "ampunan",
      "kebaikan", "syukur", "nikmat", "ilmu", "belajar", "ujian",
      "adab", "akhlak",
    ],
  },
];

const GROUP_ORDER = CATEGORY_GROUPS.map((g) => g.label).concat("Doa Lainnya");

const DOA_PRIORITY_WORDS = [
  { words: ["sebelum makan", "sesudah makan", "makan"], score: 100 },
  { words: ["sebelum tidur", "bangun tidur", "tidur"], score: 98 },
  { words: ["keluar rumah", "masuk rumah", "rumah"], score: 96 },
  { words: ["masuk masjid", "keluar masjid", "masjid"], score: 94 },
  { words: ["toilet", "wc", "kamar mandi"], score: 92 },
  { words: ["sebelum wudhu", "setelah wudhu", "wudhu"], score: 90 },
  { words: ["pakaian", "berpakaian"], score: 88 },
  { words: ["cermin"], score: 86 },
  { words: ["hujan", "angin", "guntur"], score: 84 },
  { words: ["pagi", "sore", "petang"], score: 82 },
  { words: ["perjalanan", "naik kendaraan", "kendaraan"], score: 80 },
  { words: ["sakit", "kesembuhan"], score: 78 },
  { words: ["kesehatan"], score: 76 },
  { words: ["rezeki", "utang", "hutang"], score: 74 },
  { words: ["ilmu", "belajar"], score: 72 },
  { words: ["orang tua", "ibu bapak"], score: 70 },
  { words: ["keluarga", "anak"], score: 68 },
  { words: ["pernikahan", "nikah"], score: 66 },
  { words: ["taubat", "tobat", "istigfar", "istighfar"], score: 64 },
  { words: ["syukur", "nikmat"], score: 62 },
  { words: ["perlindungan", "setan", "godaan"], score: 60 },
  { words: ["kesulitan", "kesusahan", "kesedihan"], score: 58 },
  { words: ["ujian", "musibah", "bencana"], score: 56 },
];

export function doaPriority(item) {
  const title = String(item?.title || "").toLocaleLowerCase("id");
  for (const entry of DOA_PRIORITY_WORDS) {
    for (const w of entry.words) {
      if (title.includes(w)) return entry.score;
    }
  }
  return 10;
}

function normalizeCategoryKey(raw) {
  return String(raw || "")
    .toLocaleLowerCase("id")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeTitleForDedupe(title) {
  return String(title || "")
    .toLocaleLowerCase("id")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, " ")
    .replace(/\b(doa|memohon|meminta|minta|ketika|saat|sesudah|setelah|sebelum)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeArabicForDedupe(arabic) {
  return String(arabic || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, "")
    .replace(/\s+/g, "")
    .trim();
}

export function normalizeCategory(raw) {
  const key = normalizeCategoryKey(raw);
  if (!key) return "Doa Lainnya";
  for (const group of CATEGORY_GROUPS) {
    if (group.keys.includes(key)) return group.label;
  }
  for (const group of CATEGORY_GROUPS) {
    for (const alias of group.keys) {
      if (key === alias || key.includes(alias) || alias.includes(key)) {
        return group.label;
      }
    }
  }
  return "Doa Lainnya";
}

export function normalizeDoa(item) {
  if (!item) return null;
  return {
    id: item.id ?? null,
    slug: item.slug || "",
    title: item.title || "",
    category: normalizeCategory(item.category),
    categoryRaw: item.category || "",
    arabic: item.arabic || "",
    latin: item.latin || "",
    translation: item.translation || "",
    source: item.source || "",
    priority: doaPriority(item),
  };
}

function dedupeDoa(items) {
  const seenTitle = new Set();
  const seenArabic = new Set();
  const result = [];
  for (const item of items) {
    const tKey = normalizeTitleForDedupe(item.title);
    const aKey = normalizeArabicForDedupe(item.arabic);
    if (tKey && seenTitle.has(tKey)) continue;
    if (aKey && seenArabic.has(aKey)) continue;
    if (tKey) seenTitle.add(tKey);
    if (aKey) seenArabic.add(aKey);
    result.push(item);
  }
  return result;
}

export async function fetchDoaList() {
  const payload = await getJson(`${QURAN_API}/doa`);
  const cleaned = pickList(payload)
    .filter((item) => !isNonDoa(item))
    .map(normalizeDoa)
    .filter(Boolean);
  return dedupeDoa(cleaned);
}

export async function fetchDoaBySlug(slug) {
  const list = await fetchDoaList();
  const target = String(slug || "").toLocaleLowerCase("id").trim();
  return (
    list.find((item) => item.slug.toLocaleLowerCase("id") === target) ||
    list.find((item) => String(item.id) === target) ||
    null
  );
}

export function searchDoa(list, query) {
  const q = String(query || "").toLocaleLowerCase("id").trim();
  if (!q) return list;
  return list.filter((item) =>
    `${item.title} ${item.category} ${item.categoryRaw} ${item.translation} ${item.latin} ${item.arabic} ${item.source}`
      .toLocaleLowerCase("id")
      .includes(q),
  );
}

export function sortDoaByPriority(list) {
  return [...list].sort((a, b) => {
    const pa = a.priority ?? doaPriority(a);
    const pb = b.priority ?? doaPriority(b);
    if (pb !== pa) return pb - pa;
    return String(a.title || "").localeCompare(String(b.title || ""), "id");
  });
}

export function groupDoaByCategory(list) {
  const map = new Map();
  for (const item of list) {
    const key = item.category || "Doa Lainnya";
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  }
  return Array.from(map.entries())
    .map(([category, items]) => ({
      category,
      items: sortDoaByPriority(items),
    }))
    .sort((a, b) => {
      const ia = GROUP_ORDER.indexOf(a.category);
      const ib = GROUP_ORDER.indexOf(b.category);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });
}

export function stripDoaSource(source) {
  return String(source || "")
    .replace(/\s*https?:\/\/\S+/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s*;\s*$/, "")
    .trim();
}

export function doaShareText(item) {
  if (!item) return "";
  const parts = [item.title, item.arabic, item.latin, item.translation]
    .filter(Boolean)
    .join("\n\n");
  return item.source ? `${parts}\n\nSumber: ${item.source}` : parts;
}
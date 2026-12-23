import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Clock,
  LoaderCircle,
  MapPin,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

const PRAYER_ORDER = [
  { key: "Fajr", label: "Subuh" },
  { key: "Dhuhr", label: "Dzuhur" },
  { key: "Asr", label: "Ashar" },
  { key: "Maghrib", label: "Maghrib" },
  { key: "Isha", label: "Isya" },
];

const EXTRA_ORDER = [
  { key: "Imsak", label: "Imsak" },
  { key: "Sunrise", label: "Terbit" },
  { key: "Sunset", label: "Terbenam" },
  { key: "Midnight", label: "Tengah Malam" },
];

function toMinutes(time) {
  const [h, m] = String(time || "0:0").split(":").map(Number);
  return h * 60 + (m || 0);
}

function getNextPrayer(timings, now) {
  if (!timings) return null;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  for (const p of PRAYER_ORDER) {
    const t = timings[p.key];
    if (!t) continue;
    const mins = toMinutes(t);
    if (mins > nowMin) return { ...p, time: t, tomorrow: false };
  }
  const fajr = timings.Fajr;
  if (fajr) {
    return { key: "Fajr", label: "Subuh", time: fajr, tomorrow: true };
  }
  return null;
}

function getCurrentPrayer(timings, now) {
  if (!timings) return null;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  let last = null;
  for (const p of PRAYER_ORDER) {
    const t = timings[p.key];
    if (!t) continue;
    if (toMinutes(t) <= nowMin) last = { ...p, time: t };
  }
  return last;
}

function formatClock(now) {
  return now.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function formatDate(now) {
  return now.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function JadwalSholatPage() {
  const [now, setNow] = useState(() => new Date());
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [data, setData] = useState(null);
  const [permissionDenied, setPermissionDenied] = useState(false);

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const loadPrayerTimes = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus("error");
      setError("Browser tidak menyediakan akses lokasi.");
      return;
    }
    setStatus("loading");
    setError("");
    setPermissionDenied(false);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const date = Math.floor(Date.now() / 1000);
          const url = `https://api.aladhan.com/v1/timings/${date}?latitude=${coords.latitude}&longitude=${coords.longitude}&method=20`;
          const response = await fetch(url);
          if (!response.ok) throw new Error("Jadwal salat tidak dapat dimuat.");
          const payload = await response.json();
          if (payload.code !== 200)
            throw new Error("Jadwal salat tidak tersedia untuk lokasi ini.");
          let place = "Lokasi perangkat";
          try {
            const geo = await fetch(
              `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${coords.latitude}&longitude=${coords.longitude}&language=id&format=json`,
            ).then((r) => r.json());
            place = geo.results?.[0]?.name || place;
          } catch {}
          setData({
            timings: payload.data.timings,
            place,
            date: payload.data.date.readable,
            hijri: payload.data.date.hijri,
          });
          setStatus("ready");
        } catch (err) {
          setError(err.message || "Jadwal salat gagal dimuat.");
          setStatus("error");
        }
      },
      (err) => {
        if (err.code === 1) {
          setPermissionDenied(true);
          setError(
            "Izin lokasi ditolak. Aktifkan izin lokasi untuk melihat jadwal salat berdasarkan tempatmu.",
          );
        } else {
          setError("Lokasi tidak berhasil ditemukan. Coba lagi.");
        }
        setStatus("error");
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 },
    );
  }, []);

  const nextPrayer = data?.timings ? getNextPrayer(data.timings, now) : null;
  const currentPrayer = data?.timings
    ? getCurrentPrayer(data.timings, now)
    : null;

  return (
    <main className="mx-auto w-full max-w-3xl px-3 pb-4 pt-4 sm:px-5 sm:pt-6 lg:px-6">
      <header className="mb-4">
        <h1 className="text-xl font-bold tracking-tight text-stone-900 sm:text-2xl dark:text-stone-100">
          Jadwal Sholat
        </h1>
        <p className="mt-1 max-w-lg text-xs text-stone-500 sm:text-sm dark:text-stone-400">
          Jadwal salat harian berdasarkan lokasi perangkatmu.
        </p>
      </header>

      <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3 dark:border-emerald-900 dark:bg-emerald-950/30">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
          <ShieldCheck size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <strong className="block text-xs font-semibold text-emerald-900 dark:text-emerald-200">
            Data kamu aman
          </strong>
          <p className="mt-0.5 text-[11px] leading-relaxed text-emerald-800/80 dark:text-emerald-300/80">
            Lokasi hanya diambil untuk menyinkronkan jadwal sholat berdasarkan
            tempatmu. Tidak disimpan, tidak dibagikan, dan tidak dipakai untuk
            keperluan lain.
          </p>
        </div>
      </div>

      {status === "idle" && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-stone-200 bg-stone-50 py-10 text-center dark:border-stone-800 dark:bg-stone-900">
          <MapPin size={20} className="text-emerald-700 dark:text-emerald-400" />
          <p className="max-w-xs px-4 text-[11px] text-stone-500 dark:text-stone-400">
            Izinkan akses lokasi untuk menampilkan jadwal sholat di tempatmu.
          </p>
          <button
            type="button"
            onClick={loadPrayerTimes}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-emerald-700 dark:bg-emerald-700 dark:hover:bg-emerald-600"
          >
            Izinkan & Muat Jadwal
          </button>
        </div>
      )}

      {status === "loading" && (
        <div className="flex flex-col items-center justify-center gap-2 py-12 text-stone-500 dark:text-stone-400">
          <LoaderCircle
            size={20}
            className="animate-spin text-emerald-700 dark:text-emerald-400"
          />
          <span className="text-xs font-medium">Mengambil jadwal sholat…</span>
        </div>
      )}

      {status === "error" && (
        <div className="flex items-start gap-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-900">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
            <BookOpen size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <strong className="block text-xs font-semibold text-stone-900 dark:text-stone-100">
              {permissionDenied
                ? "Izin lokasi ditolak"
                : "Jadwal belum bisa dimuat"}
            </strong>
            <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
              {error}
            </p>
            <button
              type="button"
              onClick={loadPrayerTimes}
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 dark:bg-emerald-700 dark:hover:bg-emerald-600"
            >
              <RefreshCw size={12} /> Coba lagi
            </button>
          </div>
        </div>
      )}

      {status === "ready" && data && (
        <div className="flex flex-col gap-3">
          <section className="rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-white p-4 sm:p-5 dark:border-emerald-900 dark:from-stone-800 dark:via-stone-900 dark:to-stone-900">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                  <Clock size={12} /> Sekarang
                </div>
                <p className="mt-1 font-mono text-2xl font-bold text-stone-900 sm:text-3xl dark:text-stone-100">
                  {formatClock(now)}
                </p>
                <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                  {formatDate(now)}
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-end text-right">
                <div className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                  <MapPin size={11} /> Lokasi
                </div>
                <p className="mt-1 text-xs font-semibold text-stone-900 dark:text-stone-100">
                  {data.place}
                </p>
                {data.hijri && (
                  <p className="mt-0.5 text-[10px] text-stone-500 dark:text-stone-400">
                    {data.hijri.day} {data.hijri.month?.en} {data.hijri.year} H
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-white/70 px-3 py-2.5 dark:border-emerald-800 dark:bg-stone-900/60">
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                  Sholat berikutnya
                </div>
                {nextPrayer ? (
                  <p className="mt-0.5 text-base font-bold text-stone-900 dark:text-stone-100">
                    {nextPrayer.label}{" "}
                    <span className="font-mono text-emerald-700 dark:text-emerald-400">
                      {nextPrayer.time}
                    </span>
                  </p>
                ) : (
                  <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">
                    Jadwal tidak tersedia
                  </p>
                )}
                <p className="mt-0.5 text-[10px] text-stone-500 dark:text-stone-400">
                  {currentPrayer
                    ? `Sedang berlangsung: ${currentPrayer.label}`
                    : "Belum masuk waktu salat"}
                </p>
              </div>

              <button
                type="button"
                onClick={loadPrayerTimes}
                aria-label="Muat ulang jadwal"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-stone-500 transition-colors duration-150 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </section>

          <section className="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
              Waktu sholat
            </h2>
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {PRAYER_ORDER.map((p, idx) => {
                const t = data.timings[p.key];
                const isNext = nextPrayer?.key === p.key;
                const isCurrent = currentPrayer?.key === p.key;
                const isLastOnMobile = idx === 4;
                return (
                  <div
                    key={p.key}
                    className={`rounded-lg border px-2 py-2 text-center sm:px-3 sm:py-2.5 sm:text-left ${
                      isLastOnMobile
                        ? "col-span-2 sm:col-span-1"
                        : "col-span-1"
                    } ${
                      isNext
                        ? "border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/40"
                        : isCurrent
                          ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-800 dark:bg-emerald-950/20"
                          : "border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-800/40"
                    }`}
                  >
                    <div className="text-[9px] font-semibold uppercase tracking-[0.12em] text-stone-500 sm:text-[10px] dark:text-stone-400">
                      {p.label}
                    </div>
                    <div className="mt-0.5 font-mono text-base font-bold text-stone-900 sm:text-lg dark:text-stone-100">
                      {t || "--:--"}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
              Waktu pendukung
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {EXTRA_ORDER.map((p) => {
                const t = data.timings[p.key];
                return (
                  <div
                    key={p.key}
                    className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-2 text-center sm:px-3 sm:text-left dark:border-stone-800 dark:bg-stone-800/40"
                  >
                    <div className="text-[9px] font-medium text-stone-500 sm:text-[10px] dark:text-stone-400">
                      {p.label}
                    </div>
                    <div className="mt-0.5 font-mono text-xs font-semibold text-stone-900 sm:text-sm dark:text-stone-100">
                      {t || "--:--"}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
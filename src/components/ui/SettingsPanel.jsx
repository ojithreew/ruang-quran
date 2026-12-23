import { useEffect, useState } from "react";
import { X } from "lucide-react";

const DEFAULTS = {
  arabicSize: 24,
  translationSize: 14,
  showTransliteration: true,
  showTranslation: true,
  theme: "light",
};

const STORAGE_KEY = "ruang-quran-settings";

function loadSettings() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return { ...DEFAULTS, ...stored };
  } catch {
    return DEFAULTS;
  }
}

export function applySettingsToDocument(settings) {
  const root = document.documentElement;
  root.style.setProperty("--arabic-size", `${settings.arabicSize}px`);
  root.style.setProperty(
    "--translation-size",
    `${settings.translationSize}px`,
  );
}

export function applyThemeToDocument(theme) {
  const root = document.documentElement;
  let isDark;
  if (theme === "dark") isDark = true;
  else if (theme === "light") isDark = false;
  else {
    isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  root.classList.toggle("dark", isDark);
  root.dataset.theme = isDark ? "dark" : "light";
  root.style.colorScheme = isDark ? "dark" : "light";
  return isDark;
}

export function useSettings() {
  const [settings, setSettings] = useState(loadSettings);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {}
    applySettingsToDocument(settings);
  }, [settings]);

  useEffect(() => {
    applyThemeToDocument(settings.theme);
    if (settings.theme !== "auto") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyThemeToDocument("auto");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [settings.theme]);

  const update = (patch) => setSettings((prev) => ({ ...prev, ...patch }));
  const reset = () => setSettings(DEFAULTS);

  return { settings, update, reset };
}

export default function SettingsPanel({
  open,
  onClose,
  settings,
  update,
  reset,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-900/40 print:hidden"
      onClick={onClose}
      role="presentation"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Pengaturan"
        className="flex max-h-[85vh] w-full flex-col overflow-hidden rounded-t-2xl border border-emerald-100 bg-white shadow-2xl shadow-emerald-900/20 sm:mx-auto sm:max-w-md sm:rounded-t-2xl sm:rounded-b-none dark:border-stone-800 dark:bg-stone-900 dark:shadow-black/50"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-emerald-200 dark:bg-stone-700" />

        <div className="flex items-center justify-between gap-3 px-4 pb-2.5 pt-3 sm:pt-4">
          <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100">
            Pengaturan
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-stone-500 transition-colors duration-150 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
          >
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <div className="flex flex-col gap-2.5">
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950/60">
              <div className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                Ukuran huruf
              </div>
              <div className="flex flex-col gap-3">
                <SliderRow
                  label="Arab"
                  value={settings.arabicSize}
                  min={16}
                  max={40}
                  unit="px"
                  onChange={(v) => update({ arabicSize: v })}
                />
                <SliderRow
                  label="Terjemahan"
                  value={settings.translationSize}
                  min={10}
                  max={24}
                  unit="px"
                  onChange={(v) => update({ translationSize: v })}
                />
              </div>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950/60">
              <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                Tampilan
              </div>
              <div className="flex flex-col gap-1">
                <ToggleRow
                  label="Tampilkan transliterasi Latin"
                  value={settings.showTransliteration}
                  onChange={(v) => update({ showTransliteration: v })}
                />
                <ToggleRow
                  label="Tampilkan terjemahan"
                  value={settings.showTranslation}
                  onChange={(v) => update({ showTranslation: v })}
                />
              </div>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-950/60">
              <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                Tema
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { value: "light", label: "Terang" },
                  { value: "dark", label: "Gelap" },
                  { value: "auto", label: "Auto" },
                ].map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => update({ theme: value })}
                    className={`rounded-lg py-2 text-[11px] font-semibold transition-colors duration-150 ${
                      settings.theme === value
                        ? "bg-emerald-800 text-white shadow-sm shadow-emerald-900/20 dark:bg-emerald-700"
                        : "bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-stone-100 dark:bg-stone-900 dark:text-stone-300 dark:ring-stone-700 dark:hover:bg-stone-800"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-stone-600 transition-colors duration-150 hover:border-emerald-300 hover:text-emerald-800 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-emerald-700 dark:hover:text-emerald-400"
            >
              Reset ke default
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function SliderRow({ label, value, min, max, unit, onChange }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px] text-stone-600 dark:text-stone-300">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1 w-full cursor-pointer appearance-none rounded-full bg-stone-200 accent-emerald-700 dark:bg-stone-700 dark:accent-emerald-500"
        style={{
          background: `linear-gradient(to right, rgb(4 120 87) ${pct}%, ${
            document.documentElement.classList.contains("dark")
              ? "rgb(68 64 60)"
              : "rgb(231 229 228)"
          } ${pct}%)`,
        }}
      />
    </div>
  );
}

function ToggleRow({ label, value, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className="flex w-full items-center justify-between gap-2 py-1.5 text-left"
    >
      <span className="text-[11px] font-medium text-stone-600 dark:text-stone-300">
        {label}
      </span>
      <span
        className={`relative inline-flex h-4 w-8 shrink-0 items-center rounded-full transition-colors duration-150 ${
          value
            ? "bg-emerald-800 dark:bg-emerald-700"
            : "bg-stone-300 dark:bg-stone-600"
        }`}
      >
        <span
          className={`inline-block h-3 w-3 transform rounded-full bg-white shadow transition-transform duration-150 ${
            value ? "translate-x-4" : "translate-x-0.5"
          }`}
        />
      </span>
    </button>
  );
}
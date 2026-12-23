import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  X,
} from "lucide-react";
import { usePlayer } from "../../context/PlayerContext.jsx";
import { formatTime } from "../../lib/quran.js";

const SPEED_OPTIONS = [0.5, 1, 1.25, 1.5, 2];

const EQ_BARS = [
  { delay: "0s", duration: "0.9s", scale: 0.55 },
  { delay: "0.15s", duration: "1.1s", scale: 0.75 },
  { delay: "0.3s", duration: "0.8s", scale: 1 },
  { delay: "0.45s", duration: "1.05s", scale: 0.65 },
  { delay: "0.6s", duration: "0.95s", scale: 0.85 },
];

function Equalizer({ active }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-5 shrink-0 items-end gap-[3px] sm:h-6"
    >
      {EQ_BARS.map((bar, i) => (
        <span
          key={i}
          className={`eq-bar block w-[3px] origin-bottom rounded-full bg-emerald-700 dark:bg-emerald-400 ${
            active ? "eq-bar-active" : ""
          }`}
          style={{
            height: "100%",
            transform: active ? undefined : `scaleY(${bar.scale * 0.5})`,
            animationDelay: active ? bar.delay : undefined,
            animationDuration: active ? bar.duration : undefined,
          }}
        />
      ))}
    </div>
  );
}

export default function PlayerBar({ surahNameFallback }) {
  const {
    currentTrack,
    isPlaying,
    duration,
    currentTime,
    playbackRate,
    setPlaybackRate,
    seek,
    togglePlay,
    nextTrack,
    closePlayer,
  } = usePlayer();

  if (!currentTrack) return null;

  const title =
    currentTrack.surah?.name ||
    currentTrack.surah_name ||
    surahNameFallback ||
    "Al-Qur’an";

  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const safeTime =
    Number.isFinite(currentTime) && currentTime >= 0 ? currentTime : 0;
  const progress = safeDuration ? (safeTime / safeDuration) * 100 : 0;

  const cycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(playbackRate);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    setPlaybackRate(next);
  };

  const speedLabel = `${playbackRate}x`;
  const timeLabel = `${formatTime(safeTime)} / ${formatTime(safeDuration)}`;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-3 sm:px-4 sm:pb-4 lg:px-6 lg:pb-6 print:hidden">
      <style>{`
        @keyframes eq-smooth {
          0%   { transform: scaleY(0.25); }
          25%  { transform: scaleY(1);    }
          50%  { transform: scaleY(0.45); }
          75%  { transform: scaleY(0.85); }
          100% { transform: scaleY(0.25); }
        }
        .eq-bar {
          transform-origin: bottom;
        }
        .eq-bar-active {
          animation-name: eq-smooth;
          animation-iteration-count: infinite;
          animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1);
        }
        .player-seek {
          -webkit-appearance: none;
          appearance: none;
          background: transparent;
          cursor: pointer;
        }
        .player-seek::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 16px;
          height: 16px;
          background: transparent;
          border: 0;
          box-shadow: none;
          opacity: 0;
          cursor: pointer;
        }
        .player-seek::-moz-range-thumb {
          width: 16px;
          height: 16px;
          background: transparent;
          border: 0;
          box-shadow: none;
          opacity: 0;
          cursor: pointer;
        }
        .player-seek::-webkit-slider-runnable-track {
          height: 100%;
          background: transparent;
        }
        .player-seek::-moz-range-track {
          height: 100%;
          background: transparent;
        }
      `}</style>

      <div className="pointer-events-auto relative mx-auto w-full max-w-5xl">
        <footer className="relative w-full overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-white shadow-lg shadow-emerald-900/10 dark:border-emerald-900 dark:from-stone-800 dark:via-stone-900 dark:to-stone-900 dark:shadow-emerald-950/40">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[3px] overflow-hidden rounded-full bg-stone-200/90 dark:bg-stone-700/90"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-500 dark:from-emerald-400 dark:via-emerald-400 dark:to-emerald-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <input
            type="range"
            min="0"
            max={safeDuration || 0}
            step="0.01"
            value={Math.min(safeTime, safeDuration || 0)}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Posisi audio"
            className="player-seek absolute inset-x-0 top-0 h-[3px] w-full"
          />

          <div className="flex items-center gap-2 px-3 py-3 sm:gap-3 sm:px-6 sm:py-4">
            <Equalizer active={isPlaying} />

            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:w-48 sm:flex-none sm:shrink-0">
              <div className="min-w-0 flex-1">
                <strong className="block truncate text-xs font-semibold leading-tight text-stone-900 sm:text-sm dark:text-stone-100">
                  {title}
                </strong>
                <small className="block truncate text-[10px] leading-tight text-stone-500 sm:text-[11px] dark:text-stone-400">
                  Ayat {currentTrack.number} · Mishary
                </small>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
              <button
                type="button"
                aria-label="Ayat sebelumnya"
                onClick={() => nextTrack(-1)}
                className="flex h-8 w-8 items-center justify-center rounded-md text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
              >
                <SkipBack size={16} fill="currentColor" />
              </button>
              <button
                type="button"
                aria-label={isPlaying ? "Jeda" : "Putar"}
                onClick={togglePlay}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-800 text-white shadow-sm shadow-emerald-900/20 active:scale-95 dark:bg-emerald-700 dark:hover:bg-emerald-600"
              >
                {isPlaying ? (
                  <Pause size={16} fill="currentColor" />
                ) : (
                  <Play size={16} fill="currentColor" />
                )}
              </button>
              <button
                type="button"
                aria-label="Ayat berikutnya"
                onClick={() => nextTrack(1)}
                className="flex h-8 w-8 items-center justify-center rounded-md text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
              >
                <SkipForward size={16} fill="currentColor" />
              </button>
              <button
                type="button"
                onClick={cycleSpeed}
                aria-label={`Kecepatan ${speedLabel}`}
                title={`Kecepatan ${speedLabel} (klik untuk ganti)`}
                className="flex h-8 min-w-[42px] items-center justify-center rounded-md px-2 text-[11px] font-bold text-emerald-800 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-stone-800"
              >
                {speedLabel}
              </button>
              <button
                type="button"
                onClick={closePlayer}
                aria-label="Tutup player"
                title="Tutup"
                className="flex h-8 w-8 items-center justify-center rounded-md text-stone-500 hover:bg-red-50 hover:text-red-600 dark:text-stone-400 dark:hover:bg-red-950 dark:hover:text-red-400"
              >
                <X size={16} />
              </button>
            </div>

            <div className="hidden min-w-0 flex-1 items-center justify-end sm:flex">
              <span className="shrink-0 text-sm tabular-nums font-medium leading-none text-stone-500 dark:text-stone-400">
                {timeLabel}
              </span>
            </div>
          </div>

          <div className="px-3 pb-2.5 text-center sm:hidden">
            <span className="text-[11px] tabular-nums font-medium text-stone-500 dark:text-stone-400">
              {timeLabel}
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
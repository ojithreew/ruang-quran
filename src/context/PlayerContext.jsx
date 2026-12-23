import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { formatTime, verseAudio } from "../lib/quran.js";

const STORAGE_KEY = "ruang-quran-player";
const RATE_KEY = "ruang-quran-playback-rate";

const PlayerContext = createContext(null);

function readStored() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  } catch {
    return null;
  }
}

function readStoredRate() {
  try {
    const value = Number(localStorage.getItem(RATE_KEY));
    return Number.isFinite(value) && value > 0 ? value : 1;
  } catch {
    return 1;
  }
}

export function PlayerProvider({ children }) {
  const stored = useRef(readStored());

  const [currentTrack, setCurrentTrack] = useState(
    () => stored.current?.track || null,
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(
    () => stored.current?.time || 0,
  );
  const [volume, setVolume] = useState(() => stored.current?.volume ?? 0.8);
  const [playbackRate, setPlaybackRate] = useState(readStoredRate);
  const [endedNaturally, setEndedNaturally] = useState(false);

  const audioRef = useRef(null);
  const playlistRef = useRef([]);
  const trackIndexRef = useRef(0);
  const isPlayingRef = useRef(false);
  const playbackNotificationRef = useRef(null);
  const hasRestoredRef = useRef(false);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const payload = {
      track: currentTrack,
      time: currentTime,
      volume,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {}
  }, [currentTrack, currentTime, volume]);

  useEffect(() => {
    try {
      localStorage.setItem(RATE_KEY, String(playbackRate));
    } catch {}
    if (audioRef.current) audioRef.current.playbackRate = playbackRate;
  }, [playbackRate]);

  const showPlaybackNotification = useCallback((verse) => {
    if (!("Notification" in window) || Notification.permission !== "granted")
      return;
    playbackNotificationRef.current?.close();
    try {
      const surahName = verse.surah?.name || verse.surah_name || "Al-Qur’an";
      const notification = new Notification("Sedang memutar Al-Qur’an", {
        body: `${surahName} · Ayat ${verse.number}`,
        tag: "ruang-quran-playback",
        silent: true,
      });
      notification.onclick = () => {
        window.focus();
        notification.close();
      };
      playbackNotificationRef.current = notification;
    } catch {}
  }, []);

  const requestPlaybackNotification = useCallback(
    (verse) => {
      if (!("Notification" in window)) return;
      if (Notification.permission === "granted") {
        showPlaybackNotification(verse);
        return;
      }
      if (Notification.permission === "default") {
        Notification.requestPermission()
          .then((permission) => {
            if (permission === "granted" && isPlayingRef.current)
              showPlaybackNotification(verse);
          })
          .catch(() => {});
      }
    },
    [showPlaybackNotification],
  );

  const startTrack = useCallback(
    (verse, opts = {}) => {
      const url = verseAudio(verse);
      if (!url || !audioRef.current) return;
      const audio = audioRef.current;
      audio.src = url;
      audio.volume = volume;
      audio.playbackRate = playbackRate;
      setCurrentTrack(verse);
      setDuration(0);
      setEndedNaturally(false);
      if (typeof opts.startAt === "number") {
        const trySeek = () => {
          try {
            audio.currentTime = opts.startAt;
          } catch {}
        };
        audio.addEventListener("loadedmetadata", trySeek, { once: true });
        setCurrentTime(opts.startAt);
      } else {
        setCurrentTime(0);
      }
      setIsPlaying(true);
      showPlaybackNotification(verse);
      audio
        .play()
        .then(() => {
          if (typeof opts.startAt === "number") {
            try {
              audio.currentTime = opts.startAt;
            } catch {}
          }
        })
        .catch(() => setIsPlaying(false));
    },
    [volume, playbackRate, showPlaybackNotification],
  );

  const playQueue = useCallback(
    (queue, index = 0) => {
      const validQueue = queue.filter((verse) => verseAudio(verse));
      if (!validQueue.length) return;
      const safeIndex = Math.min(Math.max(index, 0), validQueue.length - 1);
      playlistRef.current = validQueue;
      trackIndexRef.current = safeIndex;
      setEndedNaturally(false);
      requestPlaybackNotification(validQueue[safeIndex]);
      startTrack(validQueue[safeIndex]);
    },
    [requestPlaybackNotification, startTrack],
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      setEndedNaturally(false);
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, []);

  const toggleVerse = useCallback(
    (verse, queue = []) => {
      if (
        currentTrack?.global_number === verse.global_number &&
        audioRef.current
      ) {
        togglePlay();
        return;
      }
      const index = queue.findIndex(
        (item) => item.global_number === verse.global_number,
      );
      playQueue(queue.length ? queue : [verse], index < 0 ? 0 : index);
    },
    [currentTrack, playQueue, togglePlay],
  );

  const nextTrack = useCallback(
    async (direction = 1) => {
      const queue = playlistRef.current;
      if (!queue.length) return;
      const next = trackIndexRef.current + direction;
      if (next < 0 || next >= queue.length) {
        setIsPlaying(false);
        if (direction > 0) setEndedNaturally(true);
        return;
      }
      trackIndexRef.current = next;
      startTrack(queue[next]);
    },
    [startTrack],
  );

  const handleEnded = useCallback(() => {
    if (trackIndexRef.current < playlistRef.current.length - 1) {
      nextTrack(1);
    } else {
      setIsPlaying(false);
      setEndedNaturally(true);
    }
  }, [nextTrack]);

  const seek = useCallback((time) => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.currentTime = time;
    } catch {}
    setCurrentTime(time);
  }, []);

  const closePlayer = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      try {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
      } catch {}
    }
    setIsPlaying(false);
    setCurrentTrack(null);
    setCurrentTime(0);
    setDuration(0);
    setEndedNaturally(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration || 0);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnd = () => handleEnded();
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("durationchange", onMeta);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnd);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("durationchange", onMeta);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnd);
    };
  }, [handleEnded]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

  useEffect(() => {
    if (hasRestoredRef.current) return;
    hasRestoredRef.current = true;
    const data = stored.current;
    if (!data?.track) return;
    const audio = audioRef.current;
    if (!audio) return;
    const url = verseAudio(data.track);
    if (!url) return;
    audio.src = url;
    audio.volume = data.volume ?? 0.8;
    audio.playbackRate = playbackRate;
    const restoreTime = data.time || 0;
    audio.addEventListener(
      "loadedmetadata",
      () => {
        if (restoreTime > 0 && restoreTime < audio.duration) {
          try {
            audio.currentTime = restoreTime;
          } catch {}
        }
        setDuration(audio.duration || 0);
      },
      { once: true },
    );
    playlistRef.current = [data.track];
    trackIndexRef.current = 0;
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const session = navigator.mediaSession;
    if (currentTrack && "MediaMetadata" in window) {
      session.metadata = new window.MediaMetadata({
        title: `${currentTrack.surah?.name || currentTrack.surah_name || "Al-Qur’an"} · Ayat ${currentTrack.number}`,
        artist: currentTrack.audio?.reciter || "Mishary Rashid Alafasy",
        album: "Ruang Qur’an",
      });
    }
    session.playbackState = isPlaying
      ? "playing"
      : currentTrack
        ? "paused"
        : "none";
    const actions = {
      play: () => {
        setEndedNaturally(false);
        audioRef.current?.play().catch(() => {});
      },
      pause: () => audioRef.current?.pause(),
      previoustrack: () => nextTrack(-1),
      nexttrack: () => nextTrack(1),
      seekto: (event) => {
        if (audioRef.current && Number.isFinite(event.seekTime))
          audioRef.current.currentTime = event.seekTime;
      },
    };
    for (const [action, handler] of Object.entries(actions)) {
      try {
        session.setActionHandler(action, handler);
      } catch {}
    }
    return () => {
      for (const action of Object.keys(actions)) {
        try {
          session.setActionHandler(action, null);
        } catch {}
      }
    };
  }, [currentTrack, isPlaying, nextTrack]);

  useEffect(() => {
    if (
      !("mediaSession" in navigator) ||
      duration <= 0 ||
      typeof navigator.mediaSession.setPositionState !== "function"
    )
      return;
    try {
      navigator.mediaSession.setPositionState({
        duration,
        playbackRate: playbackRate,
        position: Math.min(currentTime, duration),
      });
    } catch {}
  }, [currentTime, duration, playbackRate]);

  const value = useMemo(
    () => ({
      currentTrack,
      isPlaying,
      duration,
      currentTime,
      volume,
      setVolume,
      playbackRate,
      setPlaybackRate,
      seek,
      playQueue,
      toggleVerse,
      togglePlay,
      nextTrack,
      closePlayer,
      endedNaturally,
      formatTime,
    }),
    [
      currentTrack,
      isPlaying,
      duration,
      currentTime,
      volume,
      playbackRate,
      seek,
      playQueue,
      toggleVerse,
      togglePlay,
      nextTrack,
      closePlayer,
      endedNaturally,
    ],
  );

  return (
    <PlayerContext.Provider value={value}>
      {children}
      <audio ref={audioRef} preload="none" playsInline />
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used inside PlayerProvider");
  return ctx;
}
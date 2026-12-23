import { useEffect, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { PlayerProvider, usePlayer } from "./context/PlayerContext.jsx";
import { useQuranData } from "./lib/useQuranData.js";
import { translationText } from "./lib/quran.js";
import Topbar from "./components/ui/Topbar.jsx";
import BookmarksDrawer from "./components/ui/BookmarksDrawer.jsx";
import PlayerBar from "./components/ui/PlayerBar.jsx";
import SettingsPanel, {
  useSettings,
} from "./components/ui/SettingsPanel.jsx";
import { ReadingMenu } from "./components/ui/ReadingMenu.jsx";
import HomePage from "./pages/HomePage.jsx";
import ReadPage from "./pages/ReadPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import DoaPage from "./pages/DoaPage.jsx";
import AsmaulHusnaPage from "./pages/AsmaulHusnaPage.jsx";
import KisahNabiPage from "./pages/KisahNabiPage.jsx";
import JadwalSholatPage from "./pages/JadwalSholatPage.jsx";

function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const data = useQuranData();
  const { currentTrack } = usePlayer();

  const [searchText, setSearchText] = useState("");
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ruang-quran-bookmarks") || "[]");
    } catch {
      return [];
    }
  });
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [showBottomMenu, setShowBottomMenu] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [printTarget, setPrintTarget] = useState(null);

  const {
    settings,
    update: updateSettings,
    reset: resetSettings,
  } = useSettings();

  useEffect(() => {
    localStorage.setItem("ruang-quran-bookmarks", JSON.stringify(bookmarks));
  }, [bookmarks]);

  const printVerse = (verse) => {
    setPrintTarget(verse.global_number);
    window.setTimeout(() => window.print(), 100);
  };

  const printReading = () => {
    setPrintTarget("reading");
    window.setTimeout(() => window.print(), 100);
  };

  useEffect(() => {
    const clearPrintMode = () => setPrintTarget(null);
    window.addEventListener("afterprint", clearPrintMode);
    return () => window.removeEventListener("afterprint", clearPrintMode);
  }, []);

  const toggleBookmark = (verse) => {
    const key = verse.global_number || `${verse.surah?.number}-${verse.number}`;
    setBookmarks((old) =>
      old.some((item) => item.key === key)
        ? old.filter((item) => item.key !== key)
        : [
            ...old,
            {
              key,
              global_number: verse.global_number,
              surah_number: verse.surah?.number || data.activeSurah?.number,
              number: verse.number,
              surah_name: verse.surah?.name || data.activeSurah?.name,
              arabic: verse.arabic,
              translation: translationText(verse.translation),
            },
          ],
    );
  };

  const scrollToVerse = (item) => {
    const surahNumber = item.surah_number || item.surah?.number;
    if (!surahNumber) return;
    navigate(`/read/surah/${surahNumber}`, {
      state: { verseNumber: item.number, globalNumber: item.global_number },
    });
    setShowBookmarks(false);
  };

  const handleSearchSubmit = async (event) => {
    event?.preventDefault();
    const res = await data.search(searchText);
    if (!res) return;
    if (res.type === "reference") {
      navigate(`/read/surah/${res.reference.surahNumber}`, {
        state: { verseNumber: res.reference.verseNumber },
      });
    } else if (res.type === "surah") {
      navigate(`/read/surah/${res.match.number}`);
    } else {
      navigate("/read/search");
    }
  };

  const handleMenuSelect = (id) => {
    setShowBottomMenu(false);
    if (id === "quran") {
      navigate("/");
    } else if (id === "doa") {
      navigate("/doa");
    } else if (id === "asmaulhusna") {
      navigate("/asmaul-husna");
    } else if (id === "kisahnabi") {
      navigate("/kisah-nabi");
    } else if (id === "jadwalsholat") {
      navigate("/jadwal-sholat");
    }
  };

  const getActiveMenuId = (pathname) => {
    if (pathname === "/" || pathname.startsWith("/read")) return "quran";
    if (pathname.startsWith("/doa")) return "doa";
    if (pathname.startsWith("/asmaul-husna")) return "asmaulhusna";
    if (pathname.startsWith("/kisah-nabi")) return "kisahnabi";
    if (pathname.startsWith("/jadwal-sholat")) return "jadwalsholat";
    return null;
  };

  const handlePickSurah = (n, v) => {
    navigate(`/read/surah/${n}`, {
      state: v ? { verseNumber: v } : undefined,
    });
  };

  const handlePickResult = (result) => {
    const surahNumber = result.surah?.number || result.surah_number;
    if (!surahNumber) return;
    navigate(`/read/surah/${surahNumber}`, {
      state: {
        verseNumber: result.number,
        globalNumber: result.global_number,
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#f7f6f1] text-stone-900 antialiased dark:bg-stone-950 dark:text-stone-100 print:bg-white print:text-black">
      <div className="flex min-h-screen flex-col pb-28 lg:pb-32 print:min-h-0 print:pb-0">
        <Topbar
          searchText={searchText}
          onSearchTextChange={setSearchText}
          onClearSearch={() => {
            setSearchText("");
            data.setSearchResults(null);
          }}
          onResetHome={() => data.setSearchResults(null)}
          onOpenMenu={() => setShowBottomMenu(true)}
          onOpenSettings={() => setShowSettings(true)}
          surahs={data.surahs}
          onPickSurah={handlePickSurah}
          onPickResult={handlePickResult}
        />

        <div className="flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  bookmarks={bookmarks}
                  data={data}
                  onBookmarks={() => setShowBookmarks(true)}
                  onOpenSurah={(n) => navigate(`/read/surah/${n}`)}
                  onOpenJuz={(n) => navigate(`/read/juz/${n}`)}
                  onSearch={handleSearchSubmit}
                />
              }
            />
            <Route
              path="/read/search"
              element={
                <ReadPage
                  data={data}
                  bookmarks={bookmarks}
                  toggleBookmark={toggleBookmark}
                  printTarget={printTarget}
                  setPrintTarget={setPrintTarget}
                  printVerse={printVerse}
                  printReading={printReading}
                  searchText={searchText}
                  settings={settings}
                />
              }
            />
            <Route
              path="/read/:type/:number"
              element={
                <ReadPage
                  data={data}
                  bookmarks={bookmarks}
                  toggleBookmark={toggleBookmark}
                  printTarget={printTarget}
                  setPrintTarget={setPrintTarget}
                  printVerse={printVerse}
                  printReading={printReading}
                  searchText={searchText}
                  settings={settings}
                />
              }
            />
            <Route
              path="/read"
              element={<Navigate to="/read/surah/1" replace />}
            />
            <Route path="/doa" element={<DoaPage />} />
            <Route path="/asmaul-husna" element={<AsmaulHusnaPage />} />
            <Route path="/kisah-nabi" element={<KisahNabiPage />} />
            <Route path="/jadwal-sholat" element={<JadwalSholatPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>

        <PlayerBar
          surahNameFallback={currentTrack?.surah?.name || data.activeSurah?.name}
        />
      </div>

      <ReadingMenu
        open={showBottomMenu}
        onClose={() => setShowBottomMenu(false)}
        onSelect={handleMenuSelect}
        activeId={getActiveMenuId(location.pathname)}
      />

      <BookmarksDrawer
        open={showBookmarks}
        onClose={() => setShowBookmarks(false)}
        bookmarks={bookmarks}
        onOpenVerse={scrollToVerse}
      />

      <SettingsPanel
        open={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        update={updateSettings}
        reset={resetSettings}
      />
    </div>
  );
}

export default function App() {
  return (
    <PlayerProvider>
      <AppShell />
    </PlayerProvider>
  );
}
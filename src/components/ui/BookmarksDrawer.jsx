import { Bookmark, X } from "lucide-react";

export default function BookmarksDrawer({
  open,
  onClose,
  bookmarks,
  onOpenVerse,
}) {
  if (!open) return null;

  return (
    <div className="bookmark-overlay" role="presentation" onClick={onClose}>
      <section
        className="bookmark-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Ayat tersimpan"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-head">
          <div>
            <span className="eyebrow">KOLEKSI PRIBADI</span>
            <h2>Ayat tersimpan</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Tutup">
            <X size={20} />
          </button>
        </div>
        {bookmarks.length ? (
          bookmarks.map((item) => (
            <button
              className="saved-item"
              key={item.key}
              onClick={() => onOpenVerse(item)}
            >
              <span className="saved-surah">
                {item.surah_name} · ayat {item.number}
              </span>
              <span className="saved-arabic" lang="ar" dir="rtl">
                {item.arabic}
              </span>
              <span className="saved-translation">{item.translation}</span>
            </button>
          ))
        ) : (
          <div className="empty-state">
            <Bookmark size={22} />
            <h3>Belum ada ayat tersimpan</h3>
            <p>Tekan ikon bookmark pada ayat untuk menyimpannya di sini.</p>
          </div>
        )}
      </section>
    </div>
  );
}
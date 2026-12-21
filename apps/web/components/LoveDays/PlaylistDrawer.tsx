"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, Search, SkipBack, SkipForward } from "lucide-react";
import { ISong } from "@love-days/utils";
import { formatMediaTime } from "@/lib/milestones";
import { cn } from "@/lib/utils";
import { YouTubeEmbed } from "./YouTubeEmbed";

type SourceFilter = "all" | "upload" | "youtube";

interface PlaylistDrawerProps {
  isOpen: boolean;
  isDesktop: boolean | null;
  songs: ISong[];
  currentTrack: number;
  isPlaying: boolean;
  canPlayAudio: boolean;
  youtubeIframeRef: React.RefObject<HTMLIFrameElement>;
  onYouTubeLoad: () => void;
  onSelectTrack: (index: number) => void;
  onPlayPause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}

const SOURCE_FILTERS: Array<{ id: SourceFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "upload", label: "Vinyl Audio" },
  { id: "youtube", label: "YouTube" },
];

const PlaylistDrawer = ({
  isOpen,
  isDesktop,
  songs,
  currentTrack,
  isPlaying,
  canPlayAudio,
  youtubeIframeRef,
  onYouTubeLoad,
  onSelectTrack,
  onPlayPause,
  onPrev,
  onNext,
  onClose,
}: PlaylistDrawerProps) => {
  const [filter, setFilter] = useState<SourceFilter>("all");
  const [query, setQuery] = useState("");
  const activeItemRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const currentSong = songs[currentTrack];
  const showMobileYouTube =
    isDesktop === false &&
    isOpen &&
    currentSong?.sourceType === "youtube" &&
    !!currentSong.youtubeVideoId;

  const filteredSongs = useMemo(() => {
    if (!isOpen) return [];
    const q = query.trim().toLowerCase();
    return songs
      .map((song, index) => ({ song, index }))
      .filter(({ song }) => {
        if (filter !== "all" && song.sourceType !== filter) return false;
        if (q && !song.title.toLowerCase().includes(q) && !song.artist.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      });
  }, [isOpen, songs, filter, query]);

  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();
    const timer = setTimeout(() => {
      activeItemRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 150);
    return () => clearTimeout(timer);
  }, [isOpen]);

  return (
    <aside
      role="dialog"
      aria-modal="true"
      aria-label="Full Playlist Drawer"
      aria-hidden={!isOpen}
      className={cn(
        "fixed z-[120] bg-paper-card border-[1.4px] border-gold rounded-[14px] p-1 shadow-[-16px_24px_56px_rgba(35,25,23,0.28)] flex flex-col transition-all duration-300 ease-editorial",
        "inset-x-2.5 bottom-2.5 h-[78svh] lg:inset-x-auto lg:top-4 lg:right-4 lg:bottom-4 lg:h-auto lg:w-[410px]",
        isOpen
          ? "visible translate-y-0 lg:translate-x-0 opacity-100 pointer-events-auto"
          : "invisible translate-y-[115%] lg:translate-y-0 lg:translate-x-[calc(100%+36px)] opacity-0 pointer-events-none"
      )}
    >
      <div className="flex-1 min-h-0 border border-gold/45 rounded-[10px] p-4 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-gold/35">
          <div>
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              OUR SOUNDTRACK · {songs.length} {songs.length === 1 ? "SONG" : "SONGS"}
            </p>
            <h2 className="mt-0.5 font-display text-[22px] font-bold text-ink">Our Playlist</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="border border-[#d8cab2] bg-paper-tray text-ink rounded-full px-3 py-1 text-xs font-medium hover:bg-gold/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson"
          >
            Close
          </button>
        </div>

        {/* Mobile YouTube Native Embed (mounted ONLY on mobile when drawer is open) */}
        {showMobileYouTube && currentSong.youtubeVideoId && (
          <div className="mt-3 shrink-0">
            <YouTubeEmbed
              key={currentSong.youtubeVideoId}
              videoId={currentSong.youtubeVideoId}
              iframeRef={youtubeIframeRef}
              onLoad={onYouTubeLoad}
              className="aspect-video w-full min-h-[200px]"
            />
            <p className="mt-1.5 text-[10.5px] text-center text-ink-muted">
              Use YouTube controls above to play video
            </p>
          </div>
        )}

        {/* Search Input */}
        <div className="relative mt-3 shrink-0">
          <Search
            className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search songs or artists..."
            aria-label="Search playlist"
            className="w-full py-2 pl-8 pr-3 rounded-lg border border-gold/60 bg-[#fffcf6]/85 text-ink text-xs placeholder:text-ink-muted focus:outline-none focus:border-crimson focus:ring-2 focus:ring-crimson/15"
          />
        </div>

        {/* Source Filter Pills */}
        <div className="mt-2.5 flex flex-wrap gap-1.5 shrink-0">
          {SOURCE_FILTERS.map(f => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={cn(
                "rounded-full px-3 py-1 text-[11px] font-medium border transition-colors",
                filter === f.id
                  ? "bg-crimson border-crimson text-paper-polaroid"
                  : "bg-transparent border-gold/55 text-ink-soft hover:bg-gold/15 hover:text-ink"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Scrollable Full Tracklist */}
        <div className="mt-3 flex-1 min-h-0 overflow-y-auto pr-1 archival-scroll flex flex-col gap-1">
          {filteredSongs.length === 0 ? (
            <div className="py-8 text-center font-body italic text-base text-ink-muted">
              No matching songs found…
            </div>
          ) : (
            filteredSongs.map(({ song, index }) => {
              const isCurrent = index === currentTrack;
              return (
                <button
                  key={song.id}
                  ref={isCurrent ? activeItemRef : undefined}
                  type="button"
                  onClick={() => onSelectTrack(index)}
                  className={cn(
                    "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg border text-left transition-colors",
                    isCurrent
                      ? "bg-crimson/[0.08] border-crimson/25"
                      : "border-transparent hover:bg-gold/15"
                  )}
                >
                  <span
                    className={cn(
                      "w-5 text-[11px] font-lining-num shrink-0",
                      isCurrent ? "text-crimson font-semibold" : "text-ink-muted"
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="flex-1 min-w-0">
                    <p
                      className={cn(
                        "text-[13px] truncate",
                        isCurrent ? "font-bold text-crimson" : "font-medium text-ink"
                      )}
                    >
                      {song.title}
                    </p>
                    <p className="text-[11px] text-ink-muted truncate">{song.artist}</p>
                  </div>

                  {isCurrent && isPlaying && (
                    <span
                      className="inline-flex items-end gap-[2px] h-2.5 shrink-0"
                      aria-hidden="true"
                    >
                      <span className="eq-bar" />
                      <span className="eq-bar" style={{ animationDelay: "0.2s" }} />
                      <span className="eq-bar" style={{ animationDelay: "0.4s" }} />
                    </span>
                  )}

                  {song.sourceType === "youtube" && (
                    <span className="text-[8.5px] font-semibold tracking-wider px-1.5 py-0.5 rounded border border-[#b09162]/65 text-ink-soft bg-[#fffcf5]/65 shrink-0">
                      YT
                    </span>
                  )}

                  {typeof song.duration === "number" && song.duration > 0 && (
                    <span className="text-[10.5px] text-ink-muted font-lining-num shrink-0">
                      {formatMediaTime(song.duration)}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Sticky Now Playing Footer */}
        {currentSong && (
          <div className="mt-2.5 pt-2.5 border-t border-gold/35 flex items-center justify-between gap-2.5 shrink-0">
            <div className="min-w-0 flex-1">
              <p className="text-[9px] uppercase tracking-[0.14em] text-ink-muted">Now Playing</p>
              <p className="font-display text-[13.5px] font-bold text-ink truncate">
                {currentSong.title}
                <span className="font-normal text-ink-soft"> — {currentSong.artist}</span>
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous track"
                className="w-7 h-7 rounded-full flex items-center justify-center text-ink-soft hover:bg-gold/20 hover:text-ink transition-colors"
              >
                <SkipBack className="w-3.5 h-3.5 fill-current" />
              </button>

              {currentSong.sourceType !== "youtube" && (
                <button
                  type="button"
                  onClick={onPlayPause}
                  disabled={!canPlayAudio}
                  aria-label={isPlaying ? "Pause" : "Play"}
                  className="w-8 h-8 rounded-full bg-crimson text-paper-polaroid flex items-center justify-center shadow-[0_6px_14px_-4px_rgba(154,39,56,0.55)] hover:bg-crimson-deep transition-transform hover:scale-105 disabled:opacity-50"
                >
                  {isPlaying ? (
                    <Pause className="w-3.5 h-3.5 fill-current" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={onNext}
                aria-label="Next track"
                className="w-7 h-7 rounded-full flex items-center justify-center text-ink-soft hover:bg-gold/20 hover:text-ink transition-colors"
              >
                <SkipForward className="w-3.5 h-3.5 fill-current" />
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default PlaylistDrawer;

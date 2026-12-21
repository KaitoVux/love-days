"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Shuffle,
  Repeat,
  Repeat1,
  ListMusic,
  Music,
} from "lucide-react";
import Image from "next/image";
import { ISong } from "@love-days/utils";
import { formatMediaTime, normalizeSafeMediaUrl } from "@/lib/milestones";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { YouTubeEmbed } from "./YouTubeEmbed";
import PlaylistDrawer from "./PlaylistDrawer";

interface MusicSidebarProps {
  songs: ISong[];
  isPlaylistDrawerOpen?: boolean;
  onOpenPlaylistDrawer?: () => void;
  onClosePlaylistDrawer?: () => void;
}

const DEFAULT_ALBUM_SRC = "/images/default-album.png";

const MusicSidebar = ({
  songs,
  isPlaylistDrawerOpen = false,
  onOpenPlaylistDrawer,
  onClosePlaylistDrawer,
}: MusicSidebarProps) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const youtubeIframeRef = useRef<HTMLIFrameElement>(null);
  const compactListRef = useRef<HTMLDivElement | null>(null);
  const activeCompactRowRef = useRef<HTMLButtonElement | null>(null);
  const hasInteractedTrackRef = useRef(false);
  const swapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [internalDrawerOpen, setInternalDrawerOpen] = useState(false);
  // Start as null until matchMedia resolves so mobile SSR never mounts a hidden desktop YouTube iframe
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isSwapping, setIsSwapping] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<"off" | "all" | "one">("off");
  const [failedThumbIds, setFailedThumbIds] = useState<Record<string, boolean>>({});

  const safeIndex = songs.length > 0 ? Math.min(currentTrack, songs.length - 1) : 0;
  const currentSong: ISong | undefined = songs[safeIndex];
  const isYouTube = currentSong?.sourceType === "youtube";
  const safeAudioUrl = normalizeSafeMediaUrl(currentSong?.fileUrl);

  const drawerOpen = onOpenPlaylistDrawer ? isPlaylistDrawerOpen : internalDrawerOpen;
  const openDrawer = useCallback(() => {
    if (onOpenPlaylistDrawer) onOpenPlaylistDrawer();
    else setInternalDrawerOpen(true);
  }, [onOpenPlaylistDrawer]);
  const closeDrawer = useCallback(() => {
    if (isDesktop === false && isYouTube) {
      // Closing the mobile drawer unmounts the YouTube iframe; keep vinyl/EQ state truthful
      setIsPlaying(false);
    }
    if (onClosePlaylistDrawer) onClosePlaylistDrawer();
    else setInternalDrawerOpen(false);
  }, [isDesktop, isYouTube, onClosePlaylistDrawer]);

  // Responsive viewport tracker so at most ONE YouTubeEmbed is mounted at any time
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Reset playing state if mobile YouTube drawer closes externally (backdrop / Escape)
  useEffect(() => {
    if (isDesktop === false && isYouTube && !drawerOpen) {
      setIsPlaying(false);
    }
  }, [isDesktop, isYouTube, drawerOpen]);

  // Cleanup swap timer on unmount
  useEffect(() => {
    return () => {
      if (swapTimerRef.current) clearTimeout(swapTimerRef.current);
    };
  }, []);

  const getAlbumSrc = useCallback(
    (song: ISong | undefined): string => {
      if (!song || failedThumbIds[song.id]) return DEFAULT_ALBUM_SRC;
      return normalizeSafeMediaUrl(song.thumbnailUrl) ?? DEFAULT_ALBUM_SRC;
    },
    [failedThumbIds]
  );

  const markThumbFailed = useCallback((songId: string) => {
    setFailedThumbIds(prev => (prev[songId] ? prev : { ...prev, [songId]: true }));
  }, []);

  const triggerSwapAnimation = useCallback(() => {
    if (swapTimerRef.current) clearTimeout(swapTimerRef.current);
    setIsSwapping(true);
    swapTimerRef.current = setTimeout(() => setIsSwapping(false), 380);
  }, []);

  const canAutoPlaySong = useCallback((song: ISong | undefined): boolean => {
    if (!song || song.sourceType === "youtube") return false;
    return Boolean(normalizeSafeMediaUrl(song.fileUrl));
  }, []);

  // Next track logic
  const handleNextTrack = useCallback(() => {
    if (songs.length === 0) return;

    if (repeatMode === "one") {
      if (isYouTube) {
        const win = youtubeIframeRef.current?.contentWindow;
        if (win) {
          win.postMessage(
            '{"event":"command","func":"seekTo","args":[0,true]}',
            "https://www.youtube.com"
          );
          win.postMessage(
            '{"event":"command","func":"playVideo","args":[]}',
            "https://www.youtube.com"
          );
        }
        setProgress(0);
        return;
      }
      if (audioRef.current && safeAudioUrl) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => setIsPlaying(false));
      }
      return;
    }

    if (repeatMode === "all" || safeIndex < songs.length - 1) {
      const nextIndex = isShuffle
        ? (() => {
            if (songs.length <= 1) return 0;
            let next = safeIndex;
            while (next === safeIndex) {
              next = Math.floor(Math.random() * songs.length);
            }
            return next;
          })()
        : (safeIndex + 1) % songs.length;

      hasInteractedTrackRef.current = true;
      triggerSwapAnimation();
      setCurrentTrack(nextIndex);
      setProgress(0);
      setDuration(0);
      setIsPlaying(canAutoPlaySong(songs[nextIndex]));
    } else {
      setIsPlaying(false);
    }
  }, [
    songs,
    repeatMode,
    isYouTube,
    safeAudioUrl,
    safeIndex,
    isShuffle,
    triggerSwapAnimation,
    canAutoPlaySong,
  ]);

  // Audio event handlers (uploaded audio tracks)
  useEffect(() => {
    if (isYouTube || !safeAudioUrl) return;
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setProgress(audio.currentTime);
    const handleLoadedMetadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };
    const handleEnded = () => handleNextTrack();

    // Read cached metadata immediately if browser already loaded it
    if (audio.readyState >= 1 && Number.isFinite(audio.duration)) {
      setDuration(audio.duration);
    }

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [isYouTube, safeAudioUrl, safeIndex, handleNextTrack]);

  // Volume mute sync
  useEffect(() => {
    if (!isYouTube && audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : 0.75;
    }
  }, [isMuted, isYouTube, safeIndex]);

  // Play/pause sync for uploaded audio
  useEffect(() => {
    if (isYouTube || !safeAudioUrl) return;
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [isPlaying, isYouTube, safeAudioUrl, safeIndex]);

  // Handshake helper sent on YouTube iframe load
  const sendYouTubeListening = useCallback(() => {
    const win = youtubeIframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage('{"event":"listening"}', "https://www.youtube.com");
  }, []);

  // Listen for YouTube postMessage events (strict origin + source validation)
  useEffect(() => {
    if (!isYouTube) return;

    const handleYouTubeMessage = (event: MessageEvent) => {
      if (event.origin !== "https://www.youtube.com") return;
      const iframeWin = youtubeIframeRef.current?.contentWindow;
      if (!iframeWin || event.source !== iframeWin) return;

      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        if (data?.event === "infoDelivery" && typeof data?.info?.playerState === "number") {
          const state = data.info.playerState;
          if (state === 1) {
            setIsPlaying(true);
          } else if (state === 2) {
            setIsPlaying(false);
          } else if (state === 0) {
            setIsPlaying(false);
            handleNextTrack();
          }
        }
      } catch {
        // Ignore malformed non-JSON messages from iframe
      }
    };

    window.addEventListener("message", handleYouTubeMessage);
    return () => window.removeEventListener("message", handleYouTubeMessage);
  }, [isYouTube, handleNextTrack]);

  // Scroll active track within compact desktop list only after user changes track
  useEffect(() => {
    if (!hasInteractedTrackRef.current) return;
    const container = compactListRef.current;
    const row = activeCompactRowRef.current;
    if (!container || !row) return;
    const rowTop = row.offsetTop;
    const rowBottom = rowTop + row.offsetHeight;
    if (rowTop < container.scrollTop) {
      container.scrollTop = rowTop;
    } else if (rowBottom > container.scrollTop + container.clientHeight) {
      container.scrollTop = rowBottom - container.clientHeight;
    }
  }, [safeIndex]);

  const handlePlayPause = useCallback(() => {
    if (!currentSong) return;
    if (isYouTube) {
      if (isDesktop === false) openDrawer();
      return;
    }
    if (!safeAudioUrl) return;
    setIsPlaying(prev => !prev);
  }, [currentSong, isYouTube, isDesktop, safeAudioUrl, openDrawer]);

  const handleNext = useCallback(() => {
    if (songs.length === 0) return;
    const nextIndex = isShuffle
      ? (() => {
          if (songs.length <= 1) return 0;
          let next = safeIndex;
          while (next === safeIndex) {
            next = Math.floor(Math.random() * songs.length);
          }
          return next;
        })()
      : (safeIndex + 1) % songs.length;

    hasInteractedTrackRef.current = true;
    triggerSwapAnimation();
    setCurrentTrack(nextIndex);
    setProgress(0);
    setDuration(0);
    setIsPlaying(canAutoPlaySong(songs[nextIndex]));
  }, [songs, isShuffle, safeIndex, triggerSwapAnimation, canAutoPlaySong]);

  const handlePrev = useCallback(() => {
    if (songs.length === 0) return;
    if (!isYouTube && audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      setProgress(0);
      return;
    }
    const prevIndex = safeIndex === 0 ? songs.length - 1 : safeIndex - 1;
    hasInteractedTrackRef.current = true;
    triggerSwapAnimation();
    setCurrentTrack(prevIndex);
    setProgress(0);
    setDuration(0);
    setIsPlaying(canAutoPlaySong(songs[prevIndex]));
  }, [songs, isYouTube, safeIndex, triggerSwapAnimation, canAutoPlaySong]);

  const handleSeek = useCallback(
    (value: number[]) => {
      if (isYouTube || !audioRef.current) return;
      audioRef.current.currentTime = value[0];
      setProgress(value[0]);
    },
    [isYouTube]
  );

  const selectTrack = useCallback(
    (index: number) => {
      if (index < 0 || index >= songs.length) return;
      const chosen = songs[index];

      if (index === safeIndex) {
        if (chosen?.sourceType === "youtube") {
          if (isDesktop === false) openDrawer();
        } else if (canAutoPlaySong(chosen)) {
          setIsPlaying(prev => !prev);
        }
        return;
      }

      hasInteractedTrackRef.current = true;
      triggerSwapAnimation();
      setCurrentTrack(index);
      setProgress(0);
      setDuration(0);
      if (chosen?.sourceType === "youtube") {
        setIsPlaying(false);
        if (isDesktop === false) openDrawer();
      } else {
        setIsPlaying(canAutoPlaySong(chosen));
      }
    },
    [songs, safeIndex, triggerSwapAnimation, isDesktop, openDrawer, canAutoPlaySong]
  );

  const cycleRepeat = useCallback(() => {
    setRepeatMode(prev => (prev === "off" ? "all" : prev === "all" ? "one" : "off"));
  }, []);

  if (!currentSong) {
    return (
      <div className="hidden lg:block bg-paper-vinyl border-[1.4px] border-gold rounded-[13px] p-1 shadow-[0_12px_26px_-14px_rgba(45,29,20,0.22)]">
        <div className="border border-gold/45 rounded-[9.5px] px-5 py-6 text-center">
          <Music className="w-6 h-6 text-gold-strong mx-auto mb-2" />
          <p className="font-display text-sm font-semibold text-ink">Our Playlist</p>
          <p className="text-xs text-ink-muted mt-1">No songs available yet.</p>
        </div>
      </div>
    );
  }

  const albumSrc = getAlbumSrc(currentSong);
  const showDesktopYouTube = isDesktop === true && isYouTube && !!currentSong.youtubeVideoId;

  return (
    <>
      {/* Hidden Audio Element (uploaded audio tracks) */}
      {!isYouTube && safeAudioUrl && <audio ref={audioRef} src={safeAudioUrl} preload="metadata" />}

      {/* ===== DESKTOP DOUBLE-BORDERED VINYL TURNTABLE CARD ===== */}
      <div className="hidden lg:block bg-paper-vinyl border-[1.4px] border-gold rounded-[13px] p-1 shadow-[0_12px_26px_-14px_rgba(45,29,20,0.22)]">
        <div
          className={cn(
            "border border-gold/45 rounded-[9.5px] px-4 py-3 grid gap-3.5 items-center",
            showDesktopYouTube
              ? "grid-cols-[232px_minmax(0,1fr)]"
              : "grid-cols-[196px_minmax(0,1fr)]"
          )}
        >
          {/* Left Deck: Vinyl Turntable OR Desktop YouTube Embed (>= 200x200px ToS compliant) */}
          {showDesktopYouTube && currentSong.youtubeVideoId ? (
            <div className="flex flex-col gap-1">
              <YouTubeEmbed
                key={currentSong.youtubeVideoId}
                videoId={currentSong.youtubeVideoId}
                iframeRef={youtubeIframeRef}
                onLoad={sendYouTubeListening}
                className="w-[232px] h-[200px]"
              />
              <p className="text-[9.5px] text-center text-ink-muted">Use YouTube controls above</p>
            </div>
          ) : (
            <div className="relative h-[138px] flex items-center">
              {/* Album Sleeve */}
              <div className="relative z-[4] w-[126px] h-[126px] rounded-[3px] overflow-hidden shadow-[0_10px_22px_-6px_rgba(35,25,23,0.34)] border border-white/45 bg-[#d8c8b4]">
                <Image
                  src={albumSrc}
                  alt={currentSong.title}
                  width={128}
                  height={128}
                  className="w-full h-full object-cover"
                  onError={() => markThumbFailed(currentSong.id)}
                />
              </div>

              {/* Glossy Spinning Vinyl Record */}
              <div
                className={cn(
                  "absolute left-[68px] top-1/2 -translate-y-1/2 w-[118px] h-[118px] z-[2] transition-transform duration-500 ease-editorial",
                  isSwapping && "-translate-x-12 scale-95"
                )}
              >
                <div className={cn("vinyl-disc w-full h-full", isPlaying && "is-spinning")} />
              </div>

              {/* Pivoting Antique-Brass Tonearm SVG */}
              <svg
                className={cn(
                  "absolute -right-1 -top-0.5 w-[54px] h-[118px] z-[6] pointer-events-none origin-[41px_22px] transition-transform duration-700 ease-editorial drop-shadow-[0_4px_6px_rgba(35,25,23,0.3)]",
                  isPlaying ? "rotate-0" : "-rotate-[23deg]"
                )}
                viewBox="0 0 60 132"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <circle
                  cx="41"
                  cy="22"
                  r="11.5"
                  fill="#B1833B"
                  stroke="#78541F"
                  strokeWidth="1.3"
                />
                <circle cx="41" cy="22" r="6" fill="#E3C184" />
                <circle cx="41" cy="22" r="2.4" fill="#5A3E15" />
                <path
                  d="M41 26 L38 78 C37 94, 28 106, 17 116"
                  stroke="url(#turntableBrassGrad)"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                />
                <rect
                  x="8.5"
                  y="112"
                  width="12.5"
                  height="6.5"
                  rx="1.5"
                  transform="rotate(-44 8.5 112)"
                  fill="#78541F"
                  stroke="#E3C184"
                  strokeWidth="0.9"
                />
                <defs>
                  <linearGradient
                    id="turntableBrassGrad"
                    x1="41"
                    y1="24"
                    x2="14"
                    y2="116"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#E7C991" />
                    <stop offset="50%" stopColor="#B1833B" />
                    <stop offset="100%" stopColor="#E0BE80" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          )}

          {/* Right Column: Song Info + Scrub + Controls + Scrollable Tracklist */}
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                NOW PLAYING
              </p>
              {!isYouTube && (
                <button
                  type="button"
                  onClick={() => setIsMuted(prev => !prev)}
                  aria-label={isMuted ? "Unmute" : "Mute"}
                  className="text-ink-muted hover:text-ink transition-colors"
                >
                  {isMuted ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>

            <div className="mt-0.5 font-display text-[14.5px] font-bold text-ink truncate">
              <span>{currentSong.title}</span>
              <span className="font-medium text-ink-soft"> — {currentSong.artist}</span>
            </div>

            {/* Inline Progress Scrub (for uploaded audio) */}
            {!isYouTube && (
              <div className="mt-2 grid grid-cols-[auto_1fr_auto] items-center gap-2 text-[10px] text-ink-muted font-lining-num">
                <span>{formatMediaTime(progress)}</span>
                <Slider
                  aria-label="Seek track position"
                  value={[progress]}
                  max={duration || 100}
                  step={1}
                  className="cursor-pointer"
                  onValueChange={handleSeek}
                />
                <span>{formatMediaTime(duration)}</span>
              </div>
            )}

            {/* Playback Controls */}
            <div className="mt-2 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsShuffle(prev => !prev)}
                aria-label="Toggle shuffle"
                className={cn(
                  "w-7 h-7 rounded-full inline-flex items-center justify-center transition-colors",
                  isShuffle
                    ? "text-crimson bg-crimson/10"
                    : "text-ink-soft hover:bg-gold/20 hover:text-ink"
                )}
              >
                <Shuffle className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous track"
                className="w-7 h-7 rounded-full inline-flex items-center justify-center text-ink-soft hover:bg-gold/20 hover:text-ink transition-colors"
              >
                <SkipBack className="w-3.5 h-3.5 fill-current" />
              </button>

              {!isYouTube && (
                <button
                  type="button"
                  onClick={handlePlayPause}
                  aria-label={isPlaying ? "Pause" : "Play"}
                  disabled={!safeAudioUrl}
                  className="w-[34px] h-[34px] rounded-full bg-crimson text-paper-polaroid inline-flex items-center justify-center shadow-[0_6px_14px_-4px_rgba(154,39,56,0.55)] hover:bg-crimson-deep hover:scale-105 transition-all disabled:opacity-50"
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
                onClick={handleNext}
                aria-label="Next track"
                className="w-7 h-7 rounded-full inline-flex items-center justify-center text-ink-soft hover:bg-gold/20 hover:text-ink transition-colors"
              >
                <SkipForward className="w-3.5 h-3.5 fill-current" />
              </button>

              <button
                type="button"
                onClick={cycleRepeat}
                aria-label={`Repeat mode: ${repeatMode}`}
                className={cn(
                  "w-7 h-7 rounded-full inline-flex items-center justify-center transition-colors",
                  repeatMode !== "off"
                    ? "text-crimson bg-crimson/10"
                    : "text-ink-soft hover:bg-gold/20 hover:text-ink"
                )}
              >
                {repeatMode === "one" ? (
                  <Repeat1 className="w-3.5 h-3.5" />
                ) : (
                  <Repeat className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {/* Compact Scrollable Playlist Header + View All */}
            <div className="mt-2 pt-1.5 border-t border-gold/30 flex items-center justify-between gap-2">
              <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                PLAYLIST · {songs.length} {songs.length === 1 ? "TRACK" : "TRACKS"}
              </span>
              <button
                type="button"
                onClick={openDrawer}
                className="text-[10.5px] font-semibold text-crimson hover:bg-crimson/10 px-1.5 py-0.5 rounded transition-colors"
              >
                View all ↗
              </button>
            </div>

            <div className="relative mt-1">
              <div
                ref={compactListRef}
                className="max-h-[78px] overflow-y-auto pr-1 pb-2.5 archival-scroll flex flex-col gap-0.5"
              >
                {songs.map((track, idx) => {
                  const isCurrent = idx === safeIndex;
                  return (
                    <button
                      key={track.id}
                      ref={isCurrent ? activeCompactRowRef : undefined}
                      type="button"
                      onClick={() => selectTrack(idx)}
                      className="w-full flex items-center gap-2.5 px-1 py-1 rounded-[5px] text-left hover:bg-gold/15 transition-colors"
                    >
                      <span
                        className={cn(
                          "w-4 text-[11px] font-lining-num shrink-0",
                          isCurrent ? "text-ink font-semibold" : "text-ink-muted"
                        )}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={cn(
                          "flex-1 text-[12px] truncate",
                          isCurrent ? "font-semibold text-ink" : "text-[#3a2e28]"
                        )}
                      >
                        {track.title}
                      </span>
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
                      {track.sourceType === "youtube" && (
                        <span className="text-[8.5px] font-semibold tracking-wider px-1.5 py-px rounded border border-[#b09162]/65 text-ink-soft bg-[#fffcf5]/55 shrink-0">
                          YT
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-b from-transparent to-paper-vinyl"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ===== MOBILE FLOATING VINYL MINI-DOCK ===== */}
      <div className="fixed lg:hidden left-3.5 right-3.5 bottom-3 z-50 flex items-center gap-2.5 px-3 py-2 rounded-[13px] bg-paper-vinyl/95 backdrop-blur-md border border-gold shadow-[0_14px_30px_-8px_rgba(35,25,23,0.24)]">
        <div className="relative w-[50px] h-9 shrink-0">
          <div className="relative z-[2] w-9 h-9 rounded-[5px] overflow-hidden shadow-sm bg-[#d8c8b4]">
            <Image
              src={albumSrc}
              alt={currentSong.title}
              width={36}
              height={36}
              className="w-full h-full object-cover"
              onError={() => markThumbFailed(currentSong.id)}
            />
          </div>
          <div
            className={cn(
              "vinyl-mini-disc absolute left-4 top-[1px] w-[34px] h-[34px] z-[1]",
              isPlaying && "is-spinning"
            )}
          />
        </div>

        <button
          type="button"
          onClick={openDrawer}
          className="flex-1 min-w-0 text-left text-[12.5px] text-ink truncate"
        >
          <strong className="font-semibold">Our Playlist</strong> · {currentSong.title}
        </button>

        <button
          type="button"
          onClick={handlePlayPause}
          disabled={!isYouTube && !safeAudioUrl}
          aria-label={isYouTube ? "Open YouTube player" : isPlaying ? "Pause" : "Play"}
          className="w-[34px] h-[34px] rounded-full bg-crimson text-paper-polaroid inline-flex items-center justify-center shrink-0 disabled:opacity-50"
        >
          {isPlaying && !isYouTube ? (
            <Pause className="w-3.5 h-3.5 fill-current" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={openDrawer}
          aria-label="Open full playlist"
          className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-ink-soft hover:bg-gold/15"
        >
          <ListMusic className="w-4 h-4" />
        </button>
      </div>

      {/* ===== FULL SEARCHABLE/FILTERABLE PLAYLIST DRAWER ===== */}
      <PlaylistDrawer
        isOpen={drawerOpen}
        isDesktop={isDesktop}
        songs={songs}
        currentTrack={safeIndex}
        isPlaying={isPlaying}
        canPlayAudio={Boolean(safeAudioUrl)}
        youtubeIframeRef={youtubeIframeRef}
        onYouTubeLoad={sendYouTubeListening}
        onSelectTrack={selectTrack}
        onPlayPause={handlePlayPause}
        onPrev={handlePrev}
        onNext={handleNext}
        onClose={closeDrawer}
      />
    </>
  );
};

export default MusicSidebar;

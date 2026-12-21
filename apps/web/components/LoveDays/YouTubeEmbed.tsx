"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface YouTubeEmbedProps {
  videoId: string;
  iframeRef?: React.RefObject<HTMLIFrameElement>;
  onLoad?: () => void;
  className?: string;
}

const YOUTUBE_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Simple YouTube iframe embed with native controls.
 * - Defers iframe render until client mount so `origin` is present on first load (no double-load race)
 * - Uses ref-based postMessage handshake (no duplicate global DOM IDs)
 * - Respects YouTube ToS (visible container >= 200x200px)
 */
export const YouTubeEmbed = ({ videoId, iframeRef, onLoad, className }: YouTubeEmbedProps) => {
  const [clientOrigin, setClientOrigin] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setClientOrigin(window.location.origin.startsWith("http") ? window.location.origin : "");
    }
  }, []);

  if (!YOUTUBE_ID_PATTERN.test(videoId)) {
    return (
      <div
        className={cn(
          "relative flex items-center justify-center overflow-hidden rounded-lg bg-[#231917] text-paper-card/80 text-xs p-3 text-center",
          className
        )}
      >
        Unable to load YouTube video
      </div>
    );
  }

  const originParam = clientOrigin ? `&origin=${encodeURIComponent(clientOrigin)}` : "";
  const embedUrl = `https://www.youtube.com/embed/${videoId}?enablejsapi=1&modestbranding=1&rel=0${originParam}`;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[7px] bg-[#1d1514] border border-gold/55 shadow-[0_10px_20px_-8px_rgba(35,25,23,0.35)]",
        className
      )}
    >
      {clientOrigin !== null && (
        <iframe
          ref={iframeRef}
          src={embedUrl}
          title="YouTube video player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
          allowFullScreen
          onLoad={onLoad}
          className="absolute inset-0 w-full h-full border-0"
        />
      )}
    </div>
  );
};

export default YouTubeEmbed;

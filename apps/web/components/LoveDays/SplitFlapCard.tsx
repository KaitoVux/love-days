"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface SplitFlapCardProps {
  value: number | null;
  label: string;
  isSeconds?: boolean;
}

const SplitFlapCard = ({ value, label, isSeconds = false }: SplitFlapCardProps) => {
  const formatted = value === null ? "--" : String(value).padStart(2, "0");

  const [displayCurrent, setDisplayCurrent] = useState(formatted);
  const [displayPrev, setDisplayPrev] = useState(formatted);
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipKey, setFlipKey] = useState(0);

  const prevValueRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (value === null) return;

    if (prevValueRef.current === null) {
      prevValueRef.current = formatted;
      setDisplayCurrent(formatted);
      setDisplayPrev(formatted);
      return;
    }

    if (prevValueRef.current === formatted) return;

    const oldVal = prevValueRef.current;
    prevValueRef.current = formatted;

    if (timerRef.current) clearTimeout(timerRef.current);

    setDisplayPrev(oldVal);
    setDisplayCurrent(formatted);
    setIsFlipping(true);
    setFlipKey(k => k + 1);

    timerRef.current = setTimeout(() => {
      setDisplayPrev(formatted);
      setIsFlipping(false);
    }, 620);
  }, [formatted, value]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const digitClass = cn(
    "font-display font-bold font-lining-num tracking-[-0.02em] text-[28px] lg:text-[33px]",
    isSeconds ? "text-crimson" : "text-ink"
  );

  return (
    <div
      className={cn(
        "relative min-w-0 rounded-[9px] text-center px-1 py-2 lg:py-[7px] lg:pb-2",
        isSeconds
          ? "border-[1.8px] border-crimson bg-gradient-to-b from-[#fffbf8] to-[#f8ece8] flap-card-depth-crimson"
          : "border border-[#d4c5aa]/90 bg-[#efe6d5] lg:bg-paper-card flap-card-depth"
      )}
    >
      {/* Side hinge pins centered on the 50% mechanical split line */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute -left-[1px] top-[30px] -translate-y-1/2 w-[3.5px] h-[9px] rounded-[1.5px] z-[12]",
          isSeconds ? "bg-crimson" : "bg-[#bda98b]"
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "absolute -right-[1px] top-[30px] -translate-y-1/2 w-[3.5px] h-[9px] rounded-[1.5px] z-[12]",
          isSeconds ? "bg-crimson" : "bg-[#bda98b]"
        )}
      />

      {/* 4-layer 3D Mechanical Flip Window */}
      <div
        key={flipKey}
        className={cn(
          "flip-window w-full h-[44px] lg:h-[46px]",
          isSeconds && "is-seconds",
          isFlipping && "is-flipping"
        )}
      >
        {/* Top static: holds NEW digit waiting behind falling top leaf */}
        <div className="flip-half flip-top-static">
          <span className={cn("flip-half-inner top-0", digitClass)}>{displayCurrent}</span>
        </div>

        {/* Bottom static: holds OLD digit until landing bottom leaf settles */}
        <div className="flip-half flip-bottom-static">
          <span className={cn("flip-half-inner -top-full", digitClass)}>
            {isFlipping ? displayPrev : displayCurrent}
          </span>
        </div>

        {/* Falling top flap: OLD digit top half accelerating 0 -> -90deg */}
        <div className="flip-half flip-top-flap">
          <span className={cn("flip-half-inner top-0", digitClass)}>
            {isFlipping ? displayPrev : displayCurrent}
          </span>
        </div>

        {/* Landing bottom flap: NEW digit bottom half snapping +90deg -> 0deg */}
        <div className="flip-half flip-bottom-flap">
          <span className={cn("flip-half-inner -top-full", digitClass)}>{displayCurrent}</span>
        </div>
      </div>

      <div
        className={cn(
          "mt-1.5 text-[9px] lg:text-[9.5px] font-semibold uppercase tracking-[0.11em]",
          isSeconds ? "text-crimson" : "text-ink-soft"
        )}
      >
        {label}
      </div>
    </div>
  );
};

export default SplitFlapCard;

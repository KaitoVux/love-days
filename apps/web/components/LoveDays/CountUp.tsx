"use client";

import { useEffect, useState } from "react";
import { computeLoveDuration, LoveDuration } from "@/lib/milestones";
import SplitFlapCard from "./SplitFlapCard";

const CountUp = () => {
  const [duration, setDuration] = useState<LoveDuration | null>(null);

  // Isolated 1-second timer so siblings (Polaroids, Music Player, Drawers) never re-render at 1Hz
  useEffect(() => {
    const tick = () => setDuration(computeLoveDuration(new Date()));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  const totalDaysLabel = duration ? duration.totalDays.toLocaleString("en-US") : "—";

  return (
    <div className="flex flex-col gap-2.5 w-full min-w-0">
      {/* Hero Anniversary Day Count */}
      <div className="text-center">
        <p className="hidden lg:block text-[11px] font-medium tracking-[0.14em] uppercase text-[#3a2e28]">
          Together since August 22, 2020
        </p>

        <div className="mt-0.5 flex flex-col lg:flex-row items-center lg:items-baseline justify-center gap-0.5 lg:gap-3 leading-none">
          <span className="font-display font-bold font-lining-num text-[50px] lg:text-[54px] tracking-[-0.02em] text-crimson">
            {totalDaysLabel}
          </span>

          <span className="inline-flex items-center gap-2.5">
            {/* Mobile Left Scroll Ornament */}
            <svg
              className="inline-block lg:hidden w-11 h-4 text-gold"
              viewBox="0 0 52 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M48 9 C41 3, 33 15, 25 9 C18 4, 11 13, 6 9 C3 7, 4 4, 7 5"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>

            <span className="font-body italic font-medium text-[31px] lg:text-[45px] tracking-[-0.01em] text-ink">
              days of love
            </span>

            {/* Mobile Right Scroll Ornament */}
            <svg
              className="inline-block lg:hidden w-11 h-4 text-gold -scale-x-100"
              viewBox="0 0 52 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M48 9 C41 3, 33 15, 25 9 C18 4, 11 13, 6 9 C3 7, 4 4, 7 5"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </div>

        {/* Desktop Pure Antique-Gold Vintage Flourish */}
        <svg
          className="hidden lg:block mx-auto mt-1 w-[225px] h-3.5"
          viewBox="0 0 250 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M8 10 H86 C95 10 99 3.5 107 3.5 C114 3.5 117 8.5 125 10 C133 8.5 136 3.5 143 3.5 C151 3.5 155 10 164 10 H242"
            stroke="#C19754"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path
            d="M90 10 C98 10 103 16.5 111 16.5 C117 16.5 121 12.5 125 10 C129 12.5 133 16.5 139 16.5 C147 16.5 152 10 160 10"
            stroke="#C19754"
            strokeWidth="1.05"
            strokeLinecap="round"
            opacity="0.82"
          />
          <path d="M125 6.5 L127.5 10 L125 13.5 L122.5 10 Z" fill="#C19754" />
        </svg>
      </div>

      {/* 6 Physical Split-Flap Calendar Cards (Recessed Tray on Desktop, Direct-on-Paper 3x2 on Mobile) */}
      <div
        className="bg-transparent lg:bg-paper-tray lg:rounded-[12px] py-0.5 lg:px-3 lg:py-2.5 lg:shadow-[inset_0_1px_4px_rgba(45,29,20,0.05),0_12px_26px_-16px_rgba(45,29,20,0.24)]"
        aria-label="Live time together"
      >
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-2">
          <SplitFlapCard value={duration ? duration.years : null} label="Years" />
          <SplitFlapCard value={duration ? duration.months : null} label="Months" />
          <SplitFlapCard value={duration ? duration.days : null} label="Days" />
          <SplitFlapCard value={duration ? duration.hours : null} label="Hours" />
          <SplitFlapCard value={duration ? duration.minutes : null} label="Mins" />
          <SplitFlapCard value={duration ? duration.seconds : null} label="Secs" isSeconds />
        </div>
      </div>
    </div>
  );
};

export default CountUp;

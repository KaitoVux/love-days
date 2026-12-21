"use client";

import { Sparkles } from "lucide-react";

interface TitleProps {
  volumeRoman?: string;
  onOpenMilestones?: () => void;
}

const Title = ({ volumeRoman = "—", onOpenMilestones }: TitleProps) => {
  return (
    <header className="relative z-10 w-full max-w-[1220px] mx-auto px-3.5 sm:px-4 pt-3.5 lg:px-12 lg:pt-3.5">
      <div className="grid grid-cols-[auto_1fr_auto] lg:grid-cols-[1fr_auto_1fr] items-center gap-2 lg:gap-4">
        {/* Left: Vintage Circular Postal Cancellation Stamp */}
        <div
          className="justify-self-start inline-flex items-center -rotate-3 transition-transform duration-300 hover:rotate-0 hover:scale-105 select-none"
          title="Together since August 22, 2020"
        >
          {/* Desktop Postmark: rich espresso AUG 22 · 2020 */}
          <svg
            className="hidden lg:block text-[#2f251f]"
            width="116"
            height="56"
            viewBox="0 0 122 60"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Established August 22, 2020"
          >
            <circle cx="30" cy="30" r="24.5" stroke="currentColor" strokeWidth="1.6" />
            <circle
              cx="30"
              cy="30"
              r="19.5"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="1.6 1.5"
              opacity="0.82"
            />
            <text
              x="30"
              y="24.5"
              textAnchor="middle"
              fill="currentColor"
              fontSize="8"
              fontWeight="700"
              letterSpacing="1.1"
              className="font-sans"
            >
              AUG 22
            </text>
            <circle cx="15" cy="30" r="1.2" fill="currentColor" opacity="0.7" />
            <circle cx="45" cy="30" r="1.2" fill="currentColor" opacity="0.7" />
            <text
              x="30"
              y="39.5"
              textAnchor="middle"
              fill="currentColor"
              fontSize="8.5"
              fontWeight="700"
              letterSpacing="1.2"
              className="font-sans"
            >
              2020
            </text>
            <path
              d="M58 18 Q68 13 78 18 T98 18 T118 18"
              stroke="currentColor"
              strokeWidth="1.2"
              opacity="0.82"
              fill="none"
            />
            <path
              d="M60 25 Q70 20 80 25 T100 25 T118 25"
              stroke="currentColor"
              strokeWidth="1.2"
              opacity="0.82"
              fill="none"
            />
            <path
              d="M60 32 Q70 27 80 32 T100 32 T118 32"
              stroke="currentColor"
              strokeWidth="1.2"
              opacity="0.82"
              fill="none"
            />
            <path
              d="M58 39 Q68 34 78 39 T98 39 T118 39"
              stroke="currentColor"
              strokeWidth="1.2"
              opacity="0.82"
              fill="none"
            />
          </svg>

          {/* Mobile Postmark: antique gold 2020 */}
          <svg
            className="block lg:hidden text-[#9e7d4a] w-16 sm:w-[84px] h-auto"
            width="84"
            height="40"
            viewBox="0 0 112 54"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Established 2020"
          >
            <circle cx="26" cy="27" r="22" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="26" cy="27" r="17.5" stroke="currentColor" strokeWidth="1" opacity="0.78" />
            <text
              x="26"
              y="31"
              textAnchor="middle"
              fill="currentColor"
              fontSize="11.5"
              fontWeight="700"
              letterSpacing="0.8"
              className="font-sans"
            >
              2020
            </text>
            <path
              d="M51 17 Q60 12 70 17 T90 17 T108 17"
              stroke="currentColor"
              strokeWidth="1.15"
              opacity="0.82"
              fill="none"
            />
            <path
              d="M53 23.5 Q62 18.5 72 23.5 T92 23.5 T108 23.5"
              stroke="currentColor"
              strokeWidth="1.15"
              opacity="0.82"
              fill="none"
            />
            <path
              d="M53 30 Q62 25 72 30 T92 30 T108 30"
              stroke="currentColor"
              strokeWidth="1.15"
              opacity="0.82"
              fill="none"
            />
            <path
              d="M51 36.5 Q60 31.5 70 36.5 T90 36.5 T108 36.5"
              stroke="currentColor"
              strokeWidth="1.15"
              opacity="0.82"
              fill="none"
            />
          </svg>
        </div>

        {/* Center: Signature Two-Tone Foil Editorial Wordmark */}
        <div className="group flex flex-col items-center text-center select-none">
          <div className="inline-flex items-center gap-3">
            <span
              className="hidden lg:inline-flex items-center gap-1.5 text-gold/85"
              aria-hidden="true"
            >
              <span className="w-6 h-px bg-gradient-to-r from-transparent to-gold" />
              <span className="text-[9px] leading-none text-gold-strong animate-twinkle">✦</span>
            </span>

            <h1 className="font-display text-[30px] lg:text-[42px] font-bold tracking-[-0.015em] leading-none inline-flex items-baseline gap-1.5">
              <span className="brand-word-love">Love</span>
              <span className="text-ink">Days</span>
              <svg
                className="hidden lg:inline-block w-3.5 h-3.5 text-crimson self-start mt-1 -ml-1 drop-shadow-[0_2px_3px_rgba(154,39,56,0.25)] animate-heart-soft"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </h1>

            <span
              className="hidden lg:inline-flex items-center gap-1.5 text-gold/85"
              aria-hidden="true"
            >
              <span
                className="text-[9px] leading-none text-gold-strong animate-twinkle"
                style={{ animationDelay: "2.2s" }}
              >
                ✦
              </span>
              <span className="w-6 h-px bg-gradient-to-l from-transparent to-gold" />
            </span>
          </div>

          <p className="hidden lg:block mt-1 text-[8.5px] font-semibold tracking-[0.28em] uppercase text-gold-strong">
            OUR ARCHIVE · VOL. {volumeRoman}
          </p>
          <p className="block lg:hidden mt-1 text-[10px] font-medium tracking-[0.18em] uppercase text-ink-soft">
            EST. AUGUST 22, 2020
          </p>
        </div>

        {/* Right: Milestones Trigger */}
        <div className="justify-self-end">
          <button
            type="button"
            onClick={onOpenMilestones}
            className="hidden lg:inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-paper-card/85 border border-gold text-ink text-[13px] font-medium transition-all duration-200 hover:bg-crimson hover:border-crimson hover:text-paper-polaroid hover:-translate-y-0.5 hover:shadow-[0_8px_18px_-6px_rgba(154,39,56,0.42)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson"
          >
            <span>Milestones</span>
            <span aria-hidden="true" className="text-[11px]">
              ✦
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenMilestones}
            aria-label="Open Love Milestones"
            title="Milestones"
            className="inline-flex lg:hidden w-9 h-9 rounded-full border-[1.5px] border-crimson bg-paper-card/90 text-crimson items-center justify-center transition-colors hover:bg-crimson hover:text-paper-polaroid focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson"
          >
            <Sparkles className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Edge-to-edge double antique-gold hairline */}
      <div className="mt-2.5 flex flex-col gap-[3px]" aria-hidden="true">
        <span className="h-[1.6px] bg-gold/90" />
        <span className="h-[0.8px] bg-gold/45" />
      </div>
    </header>
  );
};

export default Title;

"use client";

import { useEffect, useRef, useState } from "react";
import { NextMilestonesResult } from "@/lib/milestones";

interface MilestoneTicketProps {
  milestones: NextMilestonesResult | null;
}

const MilestoneTicket = ({ milestones }: MilestoneTicketProps) => {
  const [mode, setMode] = useState<"days" | "anniversary">("days");
  const [isSwitching, setIsSwitching] = useState(false);
  const switchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    };
  }, []);

  const active = milestones ? milestones[mode] : null;

  const handleToggle = () => {
    if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    setIsSwitching(true);
    switchTimerRef.current = setTimeout(() => {
      setMode(prev => (prev === "days" ? "anniversary" : "days"));
      setIsSwitching(false);
    }, 160);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-live="polite"
      aria-label={
        active
          ? `${active.kicker}: ${active.title}, ${active.remainingLabel}. Activate to switch milestone view.`
          : "Upcoming milestone. Activate to switch milestone view."
      }
      onClick={handleToggle}
      onKeyDown={e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleToggle();
        }
      }}
      title="Tap to switch between Day Milestone & Yearly Anniversary"
      className="relative bg-[#f3ead7] border border-gold/80 rounded-[5px] px-3 py-1 shadow-[0_7px_18px_-10px_rgba(45,29,20,0.18)] cursor-pointer select-none transition-all duration-200 hover:-translate-y-0.5 hover:border-crimson hover:shadow-[0_11px_22px_-10px_rgba(45,29,20,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson"
    >
      {/* Left 3-hole scalloped ticket edge */}
      <div
        className="pointer-events-none absolute -left-[5px] top-1/2 -translate-y-1/2 flex flex-col gap-1.5 z-[4]"
        aria-hidden="true"
      >
        <span className="w-[9px] h-[9px] rounded-full bg-paper border border-gold/80 ticket-scallop-l" />
        <span className="w-[9px] h-[9px] rounded-full bg-paper border border-gold/80 ticket-scallop-l" />
        <span className="w-[9px] h-[9px] rounded-full bg-paper border border-gold/80 ticket-scallop-l" />
      </div>

      {/* Right 3-hole scalloped ticket edge */}
      <div
        className="pointer-events-none absolute -right-[5px] top-1/2 -translate-y-1/2 flex flex-col gap-1.5 z-[4]"
        aria-hidden="true"
      >
        <span className="w-[9px] h-[9px] rounded-full bg-paper border border-gold/80 ticket-scallop-r" />
        <span className="w-[9px] h-[9px] rounded-full bg-paper border border-gold/80 ticket-scallop-r" />
        <span className="w-[9px] h-[9px] rounded-full bg-paper border border-gold/80 ticket-scallop-r" />
      </div>

      {/* Desktop Top & Bottom V-cut tear notches along stub */}
      <span
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute -top-[6px] right-[130px] w-[11px] h-[11px] bg-paper border border-gold/80 rotate-45 z-[4] ticket-vcut-top"
      />
      <span
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute -bottom-[6px] right-[130px] w-[11px] h-[11px] bg-paper border border-gold/80 rotate-45 z-[4] ticket-vcut-bot"
      />

      {/* Inner Double-Border Ticket Frame */}
      <div
        className={`border border-gold/45 rounded-[3px] px-3 py-1.5 grid grid-cols-[1fr_auto] lg:grid-cols-[1fr_110px] items-center gap-3 transition-all duration-200 ${
          isSwitching ? "opacity-0 translate-y-0.5" : "opacity-100 translate-y-0"
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#3b2f29] whitespace-nowrap overflow-hidden text-ellipsis">
            <span>{active ? active.kicker : "NEXT CHAPTER"}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{active ? active.title : "Loading milestone…"}</span>
            <span
              className="hidden sm:inline-block shrink-0 w-3.5 h-px bg-[#78604a]/55"
              aria-hidden="true"
            />
          </div>

          <div className="relative mt-1.5 h-[4.5px] rounded-full bg-gold/25 overflow-hidden">
            <div
              className="relative h-full rounded-full bg-gradient-to-r from-crimson via-[#c14a51] to-gold ticket-shimmer transition-[width] duration-700 ease-out"
              style={{ width: `${active ? active.progressPct.toFixed(1) : 0}%` }}
            />
          </div>
        </div>

        <div className="pl-3 border-l border-dashed border-gold/65 text-right">
          <span className="text-[11.5px] font-semibold text-[#6b564a] whitespace-nowrap">
            {active ? active.remainingLabel : "—"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MilestoneTicket;

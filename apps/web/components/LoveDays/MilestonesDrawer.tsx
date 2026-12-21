"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { buildMilestoneTimeline, MilestoneFilter } from "@/lib/milestones";
import { cn } from "@/lib/utils";

interface MilestonesDrawerProps {
  isOpen: boolean;
  now: Date | null;
  onClose: () => void;
}

const FILTERS: Array<{ id: MilestoneFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "days", label: "Day Milestones" },
  { id: "anniversary", label: "Anniversaries" },
];

const MilestonesDrawer = ({ isOpen, now, onClose }: MilestonesDrawerProps) => {
  const [filter, setFilter] = useState<MilestoneFilter>("all");
  const nextItemRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const items = useMemo(() => {
    if (!isOpen || !now) return [];
    return buildMilestoneTimeline(now, filter);
  }, [isOpen, now, filter]);

  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      nextItemRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 150);
    return () => clearTimeout(timer);
  }, [isOpen, filter]);

  return (
    <aside
      role="dialog"
      aria-modal="true"
      aria-label="Love Milestones Timeline"
      aria-hidden={!isOpen}
      className={cn(
        "fixed z-[120] bg-paper-card border-[1.4px] border-gold rounded-[14px] p-1 shadow-[-16px_24px_56px_rgba(35,25,23,0.28)] flex flex-col transition-all duration-300 ease-editorial",
        "inset-x-2.5 bottom-2.5 h-[74svh] lg:inset-x-auto lg:top-4 lg:right-4 lg:bottom-4 lg:h-auto lg:w-[410px]",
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
              OUR JOURNEY · SINCE AUG 22, 2020
            </p>
            <h2 className="mt-0.5 font-display text-[22px] font-bold text-ink">Love Milestones</h2>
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

        {/* Filter Pills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {FILTERS.map(f => (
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

        {/* Chronological Timeline */}
        <div className="mt-3.5 flex-1 overflow-y-auto pr-1 archival-scroll">
          <div className="relative pl-5 flex flex-col gap-2.5 before:content-[''] before:absolute before:left-[6.5px] before:top-2 before:bottom-2 before:w-[1.5px] before:bg-gradient-to-b before:from-crimson before:via-gold before:to-gold/25">
            {items.map(item => (
              <div
                key={item.id}
                ref={item.state === "next" ? nextItemRef : undefined}
                className={cn(
                  "relative px-3 py-2.5 rounded-lg border transition-colors",
                  item.state === "next"
                    ? "bg-gradient-to-br from-[#f6eddb] to-[#f1e4cb] border-crimson shadow-[0_6px_16px_-8px_rgba(154,39,56,0.25)]"
                    : "bg-[#fffcf6]/65 border-gold/30",
                  item.state === "future" && "opacity-75"
                )}
              >
                {/* Timeline node dot */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -left-[19px] top-3.5 w-2.5 h-2.5 rounded-full border-2",
                    item.state === "passed" && "bg-crimson border-crimson",
                    item.state === "next" &&
                      "bg-crimson border-[#f6eddb] shadow-[0_0_0_2.5px_#9a2738]",
                    item.state === "future" && "bg-paper-card border-gold"
                  )}
                />

                <div className="flex items-baseline justify-between gap-2">
                  <h3
                    className={cn(
                      "font-display text-[14.5px] font-bold",
                      item.state === "next" ? "text-crimson" : "text-ink"
                    )}
                  >
                    {item.title}
                  </h3>
                  <span
                    className={cn(
                      "text-[10.5px] font-semibold whitespace-nowrap",
                      item.state === "next" ? "text-crimson" : "text-ink-muted"
                    )}
                  >
                    {item.statusLabel}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-ink-soft">{item.dateLabel}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
};

export default MilestonesDrawer;

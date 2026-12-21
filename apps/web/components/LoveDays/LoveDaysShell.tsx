"use client";

import { useEffect, useMemo, useState } from "react";
import { ISong } from "@love-days/utils";
import { computeLoveDuration, computeNextMilestones, toRoman } from "@/lib/milestones";
import { cn } from "@/lib/utils";
import Title from "./Title";
import ProfileSection from "./ProfileSection";
import CountUp from "./CountUp";
import MilestoneTicket from "./MilestoneTicket";
import MilestonesDrawer from "./MilestonesDrawer";
import MusicSidebar from "./MusicSidebar";
import Footer from "./Footer";

type ActiveDrawer = "none" | "milestones" | "playlist";

interface LoveDaysShellProps {
  songs: ISong[];
}

const getCalendarKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

const LoveDaysShell = ({ songs }: LoveDaysShellProps) => {
  const [calendarDate, setCalendarDate] = useState<Date | null>(null);
  const [activeDrawer, setActiveDrawer] = useState<ActiveDrawer>("none");

  // Calendar-day clock (checks every 60s; only triggers re-render when the calendar day rolls over)
  useEffect(() => {
    const now = new Date();
    setCalendarDate(now);

    let currentKey = getCalendarKey(now);
    const interval = setInterval(() => {
      const next = new Date();
      const nextKey = getCalendarKey(next);
      if (nextKey !== currentKey) {
        currentKey = nextKey;
        setCalendarDate(next);
      }
    }, 60_000);

    return () => clearInterval(interval);
  }, []);

  // Escape key & scroll-lock management for mutually exclusive drawers
  useEffect(() => {
    if (activeDrawer === "none") return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveDrawer("none");
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeDrawer]);

  const milestones = useMemo(
    () => (calendarDate ? computeNextMilestones(calendarDate) : null),
    [calendarDate]
  );

  const volumeRoman = useMemo(() => {
    if (!calendarDate) return "—";
    const { years } = computeLoveDuration(calendarDate);
    return toRoman(Math.max(1, years));
  }, [calendarDate]);

  const isOverlayOpen = activeDrawer !== "none";

  return (
    <div className="relative min-h-[100svh] flex flex-col overflow-x-hidden">
      {/* Archival cotton paper grain */}
      <div className="paper-grain-overlay" aria-hidden="true" />

      {/* Editorial Masthead */}
      <Title volumeRoman={volumeRoman} onOpenMilestones={() => setActiveDrawer("milestones")} />

      {/* Main Two-Column Editorial Spread */}
      <main className="relative z-10 flex-1 w-full max-w-[1220px] mx-auto px-4 pt-3 pb-2 lg:px-12 lg:py-2 grid grid-cols-1 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1.02fr)] items-center gap-3 lg:gap-12">
        {/* Left: Wax-Sealed Polaroids & Pressed Botanical */}
        <ProfileSection />

        {/* Right: Hero Counter + 6 Split-Flaps + 2B Milestone Ticket + Vinyl Turntable */}
        <section className="flex flex-col gap-2.5 min-w-0 w-full">
          <CountUp />
          <MilestoneTicket milestones={milestones} />
          <MusicSidebar
            songs={songs}
            isPlaylistDrawerOpen={activeDrawer === "playlist"}
            onOpenPlaylistDrawer={() => setActiveDrawer("playlist")}
            onClosePlaylistDrawer={() => setActiveDrawer("none")}
          />
        </section>
      </main>

      {/* Footer */}
      <Footer />

      {/* Shared Backdrop for Mutually Exclusive Drawers */}
      <div
        aria-hidden={!isOverlayOpen}
        onClick={() => setActiveDrawer("none")}
        className={cn(
          "fixed inset-0 z-[100] bg-ink/45 backdrop-blur-[4px] transition-opacity duration-300",
          isOverlayOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
      />

      {/* Archival Milestones Timeline Drawer */}
      <MilestonesDrawer
        isOpen={activeDrawer === "milestones"}
        now={calendarDate}
        onClose={() => setActiveDrawer("none")}
      />
    </div>
  );
};

export default LoveDaysShell;

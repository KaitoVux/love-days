export const LOVE_START_YEAR = 2020;
export const LOVE_START_MONTH_INDEX = 7; // August (0-indexed)
export const LOVE_START_DAY = 22;

const MS_PER_DAY = 86_400_000;

export interface LoveDuration {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalDays: number;
}

export interface DayMilestoneSummary {
  kicker: string;
  title: string;
  targetDays: number;
  daysRemaining: number;
  remainingLabel: string;
  progressPct: number;
}

export interface AnniversaryMilestoneSummary {
  kicker: string;
  title: string;
  anniversaryNumber: number;
  daysRemaining: number;
  remainingLabel: string;
  progressPct: number;
}

export interface NextMilestonesResult {
  days: DayMilestoneSummary;
  anniversary: AnniversaryMilestoneSummary;
}

export type MilestoneFilter = "all" | "days" | "anniversary";

export interface MilestoneTimelineItem {
  id: string;
  type: "days" | "anniversary";
  title: string;
  date: Date;
  dateLabel: string;
  state: "passed" | "next" | "future";
  statusLabel: string;
}

const getUtcDayStamp = (year: number, monthIndex: number, day: number): number =>
  Date.UTC(year, monthIndex, day);

const getStartUtcStamp = (): number =>
  getUtcDayStamp(LOVE_START_YEAR, LOVE_START_MONTH_INDEX, LOVE_START_DAY);

const getOrdinalSuffix = (n: number): string => {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return "th";
  switch (n % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
};

export function computeLoveDuration(now: Date): LoveDuration {
  const startLocal = new Date(LOVE_START_YEAR, LOVE_START_MONTH_INDEX, LOVE_START_DAY, 0, 0, 0, 0);
  if (now.getTime() < startLocal.getTime()) {
    return {
      years: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalDays: 0,
    };
  }

  let years = now.getFullYear() - LOVE_START_YEAR;
  let months = now.getMonth() - LOVE_START_MONTH_INDEX;
  let days = now.getDate() - LOVE_START_DAY;

  if (days < 0) {
    months -= 1;
    const prevMonthDays = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    days += prevMonthDays;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const nowUtcStamp = getUtcDayStamp(now.getFullYear(), now.getMonth(), now.getDate());
  const totalDays = Math.max(0, Math.floor((nowUtcStamp - getStartUtcStamp()) / MS_PER_DAY));

  return {
    years,
    months,
    days,
    hours: now.getHours(),
    minutes: now.getMinutes(),
    seconds: now.getSeconds(),
    totalDays,
  };
}

export function computeNextMilestones(now: Date): NextMilestonesResult {
  const { totalDays } = computeLoveDuration(now);
  const step = 500;
  const isExactDayMilestone = totalDays > 0 && totalDays % step === 0;
  const nextDayTarget = isExactDayMilestone
    ? totalDays
    : Math.max(step, Math.ceil((totalDays + 1) / step) * step);
  const prevDayTarget = Math.max(0, nextDayTarget - step);
  const daysRemainingForDayMilestone = isExactDayMilestone
    ? 0
    : Math.max(0, nextDayTarget - totalDays);
  const dayProgress = isExactDayMilestone
    ? 100
    : Math.min(100, Math.max(6, ((totalDays - prevDayTarget) / step) * 100));

  const nowUtcStamp = getUtcDayStamp(now.getFullYear(), now.getMonth(), now.getDate());
  let targetYear = now.getFullYear();
  let nextAnnivStamp = getUtcDayStamp(targetYear, LOVE_START_MONTH_INDEX, LOVE_START_DAY);

  // If today is AFTER Aug 22 (not equal), roll to next year; on Aug 22 itself celebrate all day (0 days left)
  if (nowUtcStamp > nextAnnivStamp || targetYear <= LOVE_START_YEAR) {
    targetYear = Math.max(LOVE_START_YEAR + 1, targetYear + (nowUtcStamp > nextAnnivStamp ? 1 : 0));
    nextAnnivStamp = getUtcDayStamp(targetYear, LOVE_START_MONTH_INDEX, LOVE_START_DAY);
  }

  const prevAnnivStamp = getUtcDayStamp(targetYear - 1, LOVE_START_MONTH_INDEX, LOVE_START_DAY);
  const anniversaryNumber = Math.max(1, targetYear - LOVE_START_YEAR);
  const daysRemainingForAnniv = Math.max(
    0,
    Math.round((nextAnnivStamp - nowUtcStamp) / MS_PER_DAY)
  );
  const spanDays = Math.max(1, Math.round((nextAnnivStamp - prevAnnivStamp) / MS_PER_DAY));
  const annivProgress =
    daysRemainingForAnniv === 0
      ? 100
      : Math.min(100, Math.max(6, ((spanDays - daysRemainingForAnniv) / spanDays) * 100));

  const suffix = getOrdinalSuffix(anniversaryNumber).toUpperCase();

  return {
    days: {
      kicker: "NEXT CHAPTER",
      title: `${nextDayTarget.toLocaleString("en-US")} DAYS OF LOVE`,
      targetDays: nextDayTarget,
      daysRemaining: daysRemainingForDayMilestone,
      remainingLabel:
        daysRemainingForDayMilestone === 0
          ? "Today ♥"
          : `${daysRemainingForDayMilestone.toLocaleString("en-US")} days to go`,
      progressPct: dayProgress,
    },
    anniversary: {
      kicker: "NEXT ANNIVERSARY",
      title: `${anniversaryNumber}${suffix} ANNIVERSARY`,
      anniversaryNumber,
      daysRemaining: daysRemainingForAnniv,
      remainingLabel:
        daysRemainingForAnniv === 0
          ? "Today ♥"
          : `${daysRemainingForAnniv.toLocaleString("en-US")} days to go`,
      progressPct: annivProgress,
    },
  };
}

export function buildMilestoneTimeline(
  now: Date,
  filter: MilestoneFilter = "all"
): MilestoneTimelineItem[] {
  const nowUtcStamp = getUtcDayStamp(now.getFullYear(), now.getMonth(), now.getDate());
  const startUtcStamp = getStartUtcStamp();

  const dayTargets = [1, 100, 365, 500, 1000, 1500, 2000, 2500, 3000, 3650, 4000, 5000];
  const rawItems: Array<{
    id: string;
    type: "days" | "anniversary";
    title: string;
    utcStamp: number;
  }> = [];

  for (const d of dayTargets) {
    const utcStamp = startUtcStamp + (d === 1 ? 0 : d * MS_PER_DAY);
    rawItems.push({
      id: `day-${d}`,
      type: "days",
      title: d === 1 ? "Day One · Where It Began" : `${d.toLocaleString("en-US")} Days of Love`,
      utcStamp,
    });
  }

  const maxYears = Math.max(12, now.getFullYear() - LOVE_START_YEAR + 5);
  for (let yr = 1; yr <= maxYears; yr += 1) {
    const utcStamp = getUtcDayStamp(LOVE_START_YEAR + yr, LOVE_START_MONTH_INDEX, LOVE_START_DAY);
    rawItems.push({
      id: `anniv-${yr}`,
      type: "anniversary",
      title: `${yr}${getOrdinalSuffix(yr)} Anniversary`,
      utcStamp,
    });
  }

  rawItems.sort((a, b) => a.utcStamp - b.utcStamp);
  const filtered = rawItems.filter(item => filter === "all" || item.type === filter);

  let foundNext = false;
  return filtered.map(item => {
    const diffDays = Math.round((item.utcStamp - nowUtcStamp) / MS_PER_DAY);
    let state: "passed" | "next" | "future" = "future";
    let statusLabel = `In ${diffDays.toLocaleString("en-US")} days`;

    if (diffDays < 0) {
      state = "passed";
      statusLabel = "Celebrated ♥";
    } else if (diffDays === 0) {
      foundNext = true;
      state = "next";
      statusLabel = "Today ♥";
    } else if (!foundNext) {
      foundNext = true;
      state = "next";
      statusLabel = `Next · ${diffDays.toLocaleString("en-US")} days`;
    }

    const utcDate = new Date(item.utcStamp);
    const displayDate = new Date(
      utcDate.getUTCFullYear(),
      utcDate.getUTCMonth(),
      utcDate.getUTCDate()
    );
    const dateLabel = displayDate.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

    return {
      id: item.id,
      type: item.type,
      title: item.title,
      date: displayDate,
      dateLabel,
      state,
      statusLabel,
    };
  });
}

export function toRoman(value: number): string {
  const num = Math.max(1, Math.floor(value));
  const pairs: Array<[number, string]> = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];

  let remaining = num;
  let result = "";
  for (const [arabic, roman] of pairs) {
    while (remaining >= arabic) {
      result += roman;
      remaining -= arabic;
    }
  }
  return result;
}

export function formatMediaTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "0:00";
  }
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function isSafeMediaUrl(url: string | undefined): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("https://")) return true;
  return trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.startsWith("/\\");
}

export function normalizeSafeMediaUrl(url: string | undefined): string | undefined {
  if (!isSafeMediaUrl(url)) return undefined;
  return url.trim();
}

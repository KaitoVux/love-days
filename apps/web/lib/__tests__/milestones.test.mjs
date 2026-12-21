import assert from "node:assert/strict";
import test from "node:test";
import {
  LOVE_START_YEAR,
  LOVE_START_MONTH_INDEX,
  LOVE_START_DAY,
  computeLoveDuration,
  computeNextMilestones,
  buildMilestoneTimeline,
  toRoman,
  formatMediaTime,
  isSafeMediaUrl,
  normalizeSafeMediaUrl,
} from "../milestones.ts";

test("LOVE_START constants match August 22, 2020", () => {
  assert.equal(LOVE_START_YEAR, 2020);
  assert.equal(LOVE_START_MONTH_INDEX, 7);
  assert.equal(LOVE_START_DAY, 22);
});

test("computeLoveDuration clamps dates before start date to zeros", () => {
  const before = new Date(2019, 5, 10, 12, 30, 45);
  const diff = computeLoveDuration(before);
  assert.deepEqual(diff, {
    years: 0,
    months: 0,
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    totalDays: 0,
  });
});

test("computeLoveDuration computes exact calendar components across leap years and month boundaries", () => {
  const sample = new Date(2026, 11, 21, 19, 26, 33);
  const diff = computeLoveDuration(sample);
  assert.equal(diff.years, 6);
  assert.equal(diff.months, 3);
  assert.equal(diff.days, 29);
  assert.equal(diff.hours, 19);
  assert.equal(diff.minutes, 26);
  assert.equal(diff.seconds, 33);
  assert.equal(diff.totalDays, 2312);

  const leapMarch = new Date(2024, 2, 1, 8, 5, 9);
  const leapDiff = computeLoveDuration(leapMarch);
  assert.equal(leapDiff.years, 3);
  assert.equal(leapDiff.months, 6);
  assert.equal(leapDiff.days, 8);
});

test("computeNextMilestones handles standard day milestone and anniversary rollover", () => {
  const dec21 = new Date(2026, 11, 21, 19, 0, 0);
  const { days, anniversary } = computeNextMilestones(dec21);

  assert.equal(days.targetDays, 2500);
  assert.equal(days.daysRemaining, 188);
  assert.ok(days.progressPct > 60 && days.progressPct < 65);

  assert.equal(anniversary.anniversaryNumber, 7);
  assert.equal(anniversary.title, "7TH ANNIVERSARY");
  assert.equal(anniversary.daysRemaining, 244);
});

test("computeNextMilestones celebrates exact 500-day milestone and exact anniversary day", () => {
  const onAnniversaryEvening = new Date(2027, 7, 22, 23, 55, 0);
  const { anniversary } = computeNextMilestones(onAnniversaryEvening);
  assert.equal(anniversary.anniversaryNumber, 7);
  assert.equal(anniversary.daysRemaining, 0);
  assert.equal(anniversary.progressPct, 100);
  assert.equal(anniversary.remainingLabel, "Today ♥");

  // Exact Day 2500: Aug 22, 2020 + 2500 UTC days = Jun 27, 2027
  const onDay2500 = new Date(2027, 5, 27, 15, 0, 0);
  const { days } = computeNextMilestones(onDay2500);
  assert.equal(days.targetDays, 2500);
  assert.equal(days.daysRemaining, 0);
  assert.equal(days.progressPct, 100);
  assert.equal(days.remainingLabel, "Today ♥");
});

test("buildMilestoneTimeline sorts chronologically with exactly one next milestone", () => {
  const now = new Date(2026, 11, 21, 12, 0, 0);
  const all = buildMilestoneTimeline(now, "all");

  for (let i = 1; i < all.length; i += 1) {
    assert.ok(all[i].date.getTime() >= all[i - 1].date.getTime());
  }

  const nextItems = all.filter(item => item.state === "next");
  assert.equal(nextItems.length, 1);
  assert.equal(nextItems[0].title, "2,500 Days of Love");

  const onlyAnniv = buildMilestoneTimeline(now, "anniversary");
  assert.ok(onlyAnniv.every(item => item.type === "anniversary"));
  assert.equal(onlyAnniv.filter(item => item.state === "next")[0].title, "7th Anniversary");
});

test("toRoman formats positive integers and guards <= 0", () => {
  assert.equal(toRoman(0), "I");
  assert.equal(toRoman(1), "I");
  assert.equal(toRoman(4), "IV");
  assert.equal(toRoman(6), "VI");
  assert.equal(toRoman(9), "IX");
  assert.equal(toRoman(14), "XIV");
});

test("formatMediaTime and isSafeMediaUrl guard invalid and protocol-relative inputs", () => {
  assert.equal(formatMediaTime(0), "0:00");
  assert.equal(formatMediaTime(NaN), "0:00");
  assert.equal(formatMediaTime(Infinity), "0:00");
  assert.equal(formatMediaTime(-12), "0:00");
  assert.equal(formatMediaTime(178), "2:58");

  assert.equal(isSafeMediaUrl("https://example.com/song.mp3"), true);
  assert.equal(isSafeMediaUrl("  /images/default-album.png  "), true);
  assert.equal(normalizeSafeMediaUrl("  /images/default-album.png  "), "/images/default-album.png");
  assert.equal(isSafeMediaUrl("//attacker.example/song.mp3"), false);
  assert.equal(isSafeMediaUrl("/\\attacker.example/song.mp3"), false);
  assert.equal(isSafeMediaUrl("javascript:alert(1)"), false);
  assert.equal(isSafeMediaUrl("http://insecure.example.com/a.mp3"), false);
  assert.equal(isSafeMediaUrl(""), false);
  assert.equal(isSafeMediaUrl(undefined), false);
});

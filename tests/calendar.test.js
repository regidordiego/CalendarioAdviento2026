import test from "node:test";
import assert from "node:assert/strict";
import { calendar, config, vouchers } from "../src/data/calendar.js";
import { dateInZone, isUnlocked, dayState } from "../src/lib/dates.js";
import { countdownParts, midnightInZone } from "../src/lib/prelaunch.js";
import { sanitizeState, readState, writeState } from "../src/lib/storage.js";
import { resolveDoor, finalAccess } from "../src/lib/calendar-state.js";
import { normalizeSecretDate } from "../src/lib/secret-date.js";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

test("Final invitation needs every eligible opening, including in early preview", () => {
  const all = calendar.map(({ day }) => day);
  const access = (date, opened, requireDate) => finalAccess(
    calendar.map((item) => resolveDoor(item, date, opened, config)),
    date, config.anniversary.date, requireDate
  );
  assert.equal(access("2026-12-23", all, false), "hidden");
  assert.equal(access("2026-12-29", all.slice(1), true), "hidden");
  assert.equal(access("2026-12-24", all, false), "ready");
  assert.equal(access("2026-12-28", all, true), "waiting");
  assert.equal(access("2026-12-29", all, true), "ready");
});

test("Madrid midnight: the first door unlocks on Nov 30 at 23:00 UTC", () => {
  const before = dateInZone(new Date("2026-11-30T22:59:59Z"), config.timeZone);
  const after = dateInZone(new Date("2026-11-30T23:00:00Z"), config.timeZone);
  assert.equal(before, "2026-11-30");
  assert.equal(after, "2026-12-01");
  assert.equal(isUnlocked(1, before, config), false);
  assert.equal(isUnlocked(1, after, config), true);
  assert.equal(isUnlocked(2, after, config), false);
});
test("Prelaunch countdown ends at Madrid midnight without negative values", () => {
  const launch = midnightInZone("2026-12-01", config.timeZone);
  assert.equal(new Date(launch).toISOString(), "2026-11-30T23:00:00.000Z");
  assert.deepEqual(countdownParts(launch, launch - 90061_000),
    { days: 1, hours: 1, minutes: 1, seconds: 1 });
  assert.deepEqual(countdownParts(launch, launch),
    { days: 0, hours: 0, minutes: 0, seconds: 0 });
  assert.deepEqual(countdownParts(launch, launch + 60_000),
    { days: 0, hours: 0, minutes: 0, seconds: 0 });
});
test("All 24 boundaries use Madrid midnight and never reveal a later day", () => {
  for (let day = 1; day <= 24; day++) {
    const midnight = new Date(Date.UTC(2026, 11, day, -1));
    const justBefore = dateInZone(new Date(midnight.getTime() - 1));
    const atMidnight = dateInZone(midnight);
    assert.equal(isUnlocked(day, justBefore, config), false);
    assert.equal(isUnlocked(day, atMidnight, config), true);
    if (day < 24) assert.equal(isUnlocked(day + 1, atMidnight, config), false);
  }
});
test("Calendar remains accessible after December and across later years", () => {
  for (const date of ["2026-12-25", "2027-01-01", "2031-06-30"]) {
    assert.ok(calendar.every(({ day }) => isUnlocked(day, date, config)));
  }
  assert.ok(
    calendar.every(({ day }) => !isUnlocked(day, "2025-12-24", config)),
  );
});
test("An opened flag cannot bypass a future date, even after a preview", () => {
  assert.equal(dayState(24, "2026-12-01", [24], config), "locked");
  assert.equal(dayState(1, "2026-12-01", [1], config), "opened");
  assert.equal(dayState(2, "2026-12-02", [1], config), "available");
});
test("Anniversary is locked until midnight in Madrid on December 29", () => {
  assert.ok(
    dateInZone(new Date("2026-12-28T22:59:59Z")) < config.anniversary.date,
  );
  assert.equal(
    dateInZone(new Date("2026-12-28T23:00:00Z")),
    config.anniversary.date,
  );
});
test("Timezone conversion also respects summer time", () => {
  assert.equal(dateInZone(new Date("2026-07-01T22:00:00Z")), "2026-07-02");
});
test("Content covers exactly 24 days and all six distinct coupons", () => {
  assert.deepEqual(
    calendar.map(({ day }) => day),
    Array.from({ length: 24 }, (_, i) => i + 1),
  );
  const ids = calendar.flatMap((day) => day.voucherIds || []);
  assert.deepEqual(
    ids,
    vouchers.map(({ id }) => id),
  );
  assert.equal(new Set(ids).size, 6);
  assert.equal(calendar[23].type, "future");
  assert.equal(calendar[16].type, "physical");
  assert.equal(calendar[16].privateLabel, "Kit Kat");
});
test("Physical gift names are separate from all visible messages", () => {
  for (const item of calendar.filter(({ type }) => type === "physical")) {
    assert.ok(
      !`${item.title} ${item.rewardText} ${item.physicalGiftHint} ${item.note}`.includes(item.privateLabel),
    );
    assert.ok(item.physicalGiftHint.includes(String(item.day)));
  }
});
test("Day 9 uses the supplied photo puzzle, not quiz content", () => {
  const day9 = calendar[8];
  assert.equal(day9.interactionType, "photo-puzzle");
  assert.equal(day9.quiz, undefined);
  assert.equal(day9.day9Photo, day9.image.src);
  assert.equal(day9.day9Back, "Este recuerdo también tiene una versión física.\n\nBusca el paquetito número 9. ❤️");
  assert.ok(existsSync(fileURLToPath(new URL(`../public/${day9.day9Photo}`, import.meta.url))));
});
test("Days 12 through 15 keep physical gifts separate from their interactions", () => {
  const day2 = calendar[1];
  const day12 = calendar[11];
  const day13 = calendar[12];
  const day14 = calendar[13];
  const day15 = calendar[14];
  assert.equal(day2.interactionType, "scratch");
  assert.equal(day12.interactionType, "fortune-wheel");
  assert.equal(day12.wheelSegments.length, 6);
  assert.equal(new Set(day12.wheelSegments).size, 6);
  assert.deepEqual(day12.wheelSegments, ["HOY", "TOCA", "ALGO", "MUY", "DULCE", "❤️"]);
  assert.equal(day13.interactionType, "scratch-pearl");
  assert.equal(day13.variant, "pearl");
  assert.equal(day14.interactionType, "tear-wrapper");
  assert.equal(day15.interactionType, "slide-cover");
  assert.ok(!`${day12.rewardText} ${day12.physicalGiftHint}`.includes(day12.privateLabel));
  assert.ok(!`${day13.rewardText} ${day13.physicalGiftHint}`.includes(day13.privateLabel));
  assert.ok(!`${day14.rewardText} ${day14.physicalGiftHint}`.includes(day14.privateLabel));
  assert.ok(!`${day15.rewardText} ${day15.physicalGiftHint}`.includes(day15.privateLabel));
});
test("Secret date accepts equivalent Spanish forms and rejects other dates", () => {
  for (const value of ["17/11/2023", "17-11-2023", "17.11.2023", "17112023", "17 11 2023", "17 noviembre 2023", "17 de noviembre de 2023"]) {
    assert.equal(normalizeSecretDate(value), calendar[15].secretDate);
  }
  for (const value of ["29/12/2023", "17/11/2024", "11/17/2023", "17 nov 2023", "17/11/2023 extra", ""]) {
    assert.notEqual(normalizeSecretDate(value), calendar[15].secretDate);
  }
  assert.equal(calendar[15].interactionType, "secret-date");
  assert.equal(calendar[16].interactionType, "hearts");
  assert.equal(calendar[16].privateLabel, "Kit Kat");
  assert.equal(calendar[16].heartMessages.length, 3);
  assert.equal(calendar[3].interactionType, "hearts");
});
test("Days 18 and 19 use their own scenes and keep private gifts separate", () => {
  const day18 = calendar[17];
  const day19 = calendar[18];
  assert.equal(day18.interactionType, "bubbles-eighteen");
  assert.equal(day18.bubbleArrangement.length, 8);
  assert.equal(day19.interactionType, "bouquet");
  assert.equal(day19.type, "in-person");
  assert.ok(!day18.rewardText.includes(day18.privateLabel));
  assert.ok(!day19.rewardText.includes(day19.privateLabel));
  assert.equal(calendar[2].interactionType, "bubbles");
});
test("Days 20 and 21 configure the candle and the reusable quiz", () => {
  const day20 = calendar[19];
  const day21 = calendar[20];
  assert.equal(day20.interactionType, "candle");
  assert.equal(day20.candleRevealMode, "direct");
  assert.equal(calendar[5].candleRevealMode, undefined);
  assert.equal(day21.interactionType, "quiz-twenty-one");
  assert.equal(day21.quiz.question, "¿Quién quiere más al otro?");
  assert.deepEqual(day21.quiz.options, ["Yo te quiero más", "Tú me quieres más", "Los dos por igual"]);
  assert.equal(day21.quiz.correctIndex, undefined);
  assert.equal(day21.rewardText, "¡Mentira, yo te quiero más! ❤️");
  assert.equal(day21.physicalGiftHint, "Ahora ve a buscar el paquetito número 21.");
  for (const item of [day20, day21]) {
    assert.ok(!`${item.rewardText} ${item.physicalGiftHint}`.includes(item.privateLabel));
  }
  assert.equal(calendar[5].interactionType, "candle");
  assert.equal(calendar[8].interactionType, "photo-puzzle");
});

test("Days 22 and 23 use two existing vouchers and keep the physical gift private", () => {
  const day22 = calendar[21];
  const day23 = calendar[22];
  assert.equal(day22.interactionType, "voucher-envelope");
  assert.equal(day22.voucherLayout, "pair");
  assert.deepEqual(day22.voucherIds, ["05", "06"]);
  assert.equal(day23.interactionType, "gift-box");
  assert.ok(!`${day23.rewardText} ${day23.physicalGiftHint}`.includes(day23.privateLabel));
});

test("Day 24 keeps the letter and gift meaning together without advancing the anniversary date", () => {
  const day24 = calendar[23];
  assert.equal(day24.interactionType, "future-letter");
  assert.equal(day24.letter.signature, "Te quiero ❤️");
  assert.match(day24.letter.text, /Busca el paquetito número 24/);
  assert.match(day24.meaning, /primera casa/);
  const all = calendar.map(({ day }) => day);
  const doors = calendar.map((item) => resolveDoor(item, "2026-12-24", all, config));
  assert.equal(finalAccess(doors, "2026-12-24", config.anniversary.date, true), "waiting");
});
test("Storage sanitizes duplicates and corrupt values", () => {
  assert.deepEqual(
    sanitizeState({
      welcomed: "yes",
      opened: [1, 1, 24, 0, 25, "2", null],
      redeemed: ["01", "01", "07", null],
    }),
    { welcomed: false, opened: [1, 24], redeemed: ["01"] },
  );
  assert.deepEqual(sanitizeState(null), {
    welcomed: false,
    opened: [],
    redeemed: [],
  });
});
test("Missing, malformed and blocked storage all degrade gracefully", () => {
  assert.equal(readState("key", { getItem: () => null }).failed, false);
  assert.equal(readState("key", { getItem: () => "{oops" }).failed, true);
  assert.equal(readState("key", undefined).failed, true);
  assert.equal(
    writeState(
      "key",
      {},
      {
        setItem() {
          throw new Error("Quota");
        },
      },
    ),
    false,
  );
});
test("Progress and redeemed coupons survive a save/read cycle", () => {
  const memory = new Map();
  const storage = {
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => memory.set(key, value),
  };
  const value = { welcomed: true, opened: [1, 5, 11], redeemed: ["01", "04"] };
  assert.equal(writeState("test", value, storage), true);
  assert.deepEqual(readState("test", storage).state, value);
});

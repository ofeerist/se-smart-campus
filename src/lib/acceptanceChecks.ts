// Function-level acceptance checks for the availability logic.
// Runs the required AC scenarios (and a few extras) against checkAvailability.
// No UI, no booking editor — pure logic tests logged to the console.

import {
  Booking,
  checkAvailability,
  parseTimeToMinutes,
  overlaps,
} from "./availability";

export interface CheckCase {
  name: string;
  run: () => { passed: boolean; detail: string };
}

const BASE_BOOKINGS: Booking[] = [{ start: 600, end: 660 }]; // 10:00–11:00
const NOW = 540; // 09:00

function expectAvailable(name: string, start: number, end: number, blocked = false): CheckCase {
  return {
    name,
    run: () => {
      const r = checkAvailability({ now: NOW, blocked, bookings: BASE_BOOKINGS, start, end });
      const passed = r.kind === "available";
      return { passed, detail: `kind=${r.kind}; ${r.reason}` };
    },
  };
}

function expectUnavailable(name: string, start: number, end: number, blocked = false): CheckCase {
  return {
    name,
    run: () => {
      const r = checkAvailability({ now: NOW, blocked, bookings: BASE_BOOKINGS, start, end });
      const passed = r.kind === "unavailable";
      return { passed, detail: `kind=${r.kind}; ${r.reason}` };
    },
  };
}

function expectInvalid(name: string, start: number, end: number): CheckCase {
  return {
    name,
    run: () => {
      const r = checkAvailability({ now: NOW, blocked: false, bookings: BASE_BOOKINGS, start, end });
      const passed = r.kind === "invalid";
      return { passed, detail: `kind=${r.kind}; ${r.reason}` };
    },
  };
}

export const ACCEPTANCE_CASES: CheckCase[] = [
  // Required base-data checks
  expectAvailable("AC1: 11:00–12:00 touches existing end -> Available", 660, 720),
  expectUnavailable("AC2: 10:30–11:30 overlaps -> Unavailable", 630, 690),
  expectUnavailable("AC3: 11:00–12:00 with blocked -> Unavailable", 660, 720, true),
  expectAvailable("AC4: 12:00–14:00 exactly 120 min -> Available", 720, 840),
  expectUnavailable("AC5: 12:00–14:01 is 121 min -> Unavailable", 720, 841),
  expectUnavailable("AC6: 09:00–09:30 starts exactly now -> Unavailable", 540, 570),

  // Reversed / equal / bounds
  expectInvalid("Reversed: 12:00–11:00 -> Invalid", 720, 660),
  expectInvalid("Equal: 11:00–11:00 -> Invalid", 660, 660),
  expectInvalid("Below bounds: start=-1 -> Invalid", -1, 60),
  expectInvalid("Above bounds: end=1441 -> Invalid", 1380, 1441),

  // 24:00 end (1440)
  expectAvailable("Valid end 24:00: 23:30–24:00 -> Available", 1410, 1440),
  // starts exactly now is rejected; strictly later required, so 09:01 is the earliest valid start
  expectAvailable("Earliest valid start 09:01–09:31 -> Available", 541, 571),

  // Multiple existing bookings (function-level only, no UI editor)
  {
    name: "Multiple bookings: avoids both conflicts",
    run: () => {
      const bookings: Booking[] = [
        { start: 600, end: 660 },
        { start: 720, end: 780 },
        { start: 900, end: 960 },
      ];
      const r1 = checkAvailability({ now: NOW, blocked: false, bookings, start: 660, end: 720 });
      const r2 = checkAvailability({ now: NOW, blocked: false, bookings, start: 780, end: 840 });
      const passed = r1.kind === "available" && r2.kind === "available";
      return { passed, detail: `gap1=${r1.kind}, gap2=${r2.kind}` };
    },
  },
  {
    name: "Multiple bookings: overlaps the middle one",
    run: () => {
      const bookings: Booking[] = [
        { start: 600, end: 660 },
        { start: 720, end: 780 },
        { start: 900, end: 960 },
      ];
      const r = checkAvailability({ now: NOW, blocked: false, bookings, start: 760, end: 800 });
      const passed = r.kind === "unavailable";
      return { passed, detail: `kind=${r.kind}; ${r.reason}` };
    },
  },

  // Empty / malformed parse inputs
  {
    name: "Parse: empty input rejected",
    run: () => {
      const p = parseTimeToMinutes("");
      const passed = p.error !== undefined && p.minutes === undefined;
      return { passed, detail: p.error ?? "accepted" };
    },
  },
  {
    name: "Parse: malformed '9:3' rejected",
    run: () => {
      const p = parseTimeToMinutes("9:3");
      const passed = p.error !== undefined;
      return { passed, detail: p.error ?? "accepted" };
    },
  },
  {
    name: "Parse: out-of-range hour '25:00' rejected",
    run: () => {
      const p = parseTimeToMinutes("25:00");
      const passed = p.error !== undefined;
      return { passed, detail: p.error ?? "accepted" };
    },
  },
  {
    name: "Parse: '24:00' -> 1440",
    run: () => {
      const p = parseTimeToMinutes("24:00");
      const passed = p.minutes === 1440;
      return { passed, detail: p.minutes === undefined ? p.error! : String(p.minutes) };
    },
  },
  {
    name: "Parse: '09:00' -> 540",
    run: () => {
      const p = parseTimeToMinutes("09:00");
      const passed = p.minutes === 540;
      return { passed, detail: p.minutes === undefined ? p.error! : String(p.minutes) };
    },
  },

  // Booking data immutability
  {
    name: "Bookings array is never mutated",
    run: () => {
      const bookings: Booking[] = [{ start: 600, end: 660 }];
      const snapshot = JSON.stringify(bookings);
      checkAvailability({ now: NOW, blocked: false, bookings, start: 660, end: 720 });
      checkAvailability({ now: NOW, blocked: true, bookings, start: 700, end: 760 });
      const passed = JSON.stringify(bookings) === snapshot;
      return { passed, detail: `before=${snapshot} after=${JSON.stringify(bookings)}` };
    },
  },

  // Overlap predicate directly (touching endpoints)
  {
    name: "Overlap: touching endpoints do not overlap",
    run: () => {
      const booking: Booking = { start: 600, end: 660 };
      const touchEnd = !overlaps(660, 720, booking);
      const touchStart = !overlaps(540, 600, booking);
      const passed = touchEnd && touchStart;
      return { passed, detail: `touchEnd=${touchEnd}, touchStart=${touchStart}` };
    },
  },
];

/** Run all acceptance cases and log a readable report to the console. Returns the pass count. */
export function runAcceptanceChecks(): { passed: number; failed: number; results: { name: string; passed: boolean; detail: string }[] } {
  const results = ACCEPTANCE_CASES.map((c) => {
    const { passed, detail } = c.run();
    return { name: c.name, passed, detail };
  });
  const passed = results.filter((r) => r.passed).length;
  const failed = results.length - passed;

  console.groupCollapsed(`[Acceptance checks] ${passed}/${results.length} passed`);
  results.forEach((r) => {
    const tag = r.passed ? "PASS" : "FAIL";
    console.log(`[${tag}] ${r.name} — ${r.detail}`);
  });
  console.groupEnd();

  return { passed, failed, results };
}

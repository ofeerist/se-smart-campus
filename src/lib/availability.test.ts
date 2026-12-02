// Test suite for the Smart Campus Room Availability Checker.
// Tests the REAL checkAvailability function imported from @/lib/availability.
// No mocking, no duplication of booking logic.
// Each test uses a fresh, independent fixture.

import { describe, it, expect } from "vitest";
import { checkAvailability, Booking, CheckResult } from "@/lib/availability";

// ── Default fixture (re-created for every test) ──────────────────────────
const NOW = 540; // 09:00
function defaultBookings(): Booking[] {
  return [{ start: 600, end: 660 }]; // 10:00–11:00
}

/** Interpret a CheckResult as the boolean availability decision the test plan expects. */
function isAvailable(r: CheckResult): boolean {
  return r.kind === "available";
}

describe("Room availability — test plan T01–T16 plus preservation", () => {
  // ── T01: touching endpoint at end — available ────────────────────────
  it("T01: 660–720 touches existing end => true", () => {
    const r = checkAvailability({
      now: NOW, blocked: false, bookings: defaultBookings(), start: 660, end: 720,
    });
    expect(isAvailable(r)).toBe(true);
  });

  // ── T02: start equals now — past start time ──────────────────────────
  it("T02: 540–570 starts at now => false", () => {
    const r = checkAvailability({
      now: NOW, blocked: false, bookings: defaultBookings(), start: 540, end: 570,
    });
    expect(isAvailable(r)).toBe(false);
  });

  // ── T03: zero duration ───────────────────────────────────────────────
  it("T03: 720–720 zero duration => false", () => {
    const r = checkAvailability({
      now: NOW, blocked: false, bookings: defaultBookings(), start: 720, end: 720,
    });
    expect(isAvailable(r)).toBe(false);
  });

  // ── T04: reversed interval ────────────────────────────────────────────
  it("T04: 750–720 reversed => false", () => {
    const r = checkAvailability({
      now: NOW, blocked: false, bookings: defaultBookings(), start: 750, end: 720,
    });
    expect(isAvailable(r)).toBe(false);
  });

  // ── T05: end beyond the current day ───────────────────────────────────
  it("T05: 1380–1441 extends beyond 24:00 => false", () => {
    const r = checkAvailability({
      now: NOW, blocked: false, bookings: defaultBookings(), start: 1380, end: 1441,
    });
    expect(isAvailable(r)).toBe(false);
  });

  // ── T06: exactly 120 minutes — inclusive max ─────────────────────────
  it("T06: 720–840 exactly 120 min => true", () => {
    const r = checkAvailability({
      now: NOW, blocked: false, bookings: defaultBookings(), start: 720, end: 840,
    });
    expect(isAvailable(r)).toBe(true);
  });

  // ── T07: 121 minutes — exceeds max ───────────────────────────────────
  it("T07: 720–841 is 121 min => false", () => {
    const r = checkAvailability({
      now: NOW, blocked: false, bookings: defaultBookings(), start: 720, end: 841,
    });
    expect(isAvailable(r)).toBe(false);
  });

  // ── T08: touches existing booking start — available ──────────────────
  it("T08: 570–600 touches existing start => true", () => {
    const r = checkAvailability({
      now: NOW, blocked: false, bookings: defaultBookings(), start: 570, end: 600,
    });
    expect(isAvailable(r)).toBe(true);
  });

  // ── T09: partial overlap ──────────────────────────────────────────────
  it("T09: 630–690 partial overlap => false", () => {
    const r = checkAvailability({
      now: NOW, blocked: false, bookings: defaultBookings(), start: 630, end: 690,
    });
    expect(isAvailable(r)).toBe(false);
  });

  // ── T10: fully spans existing booking ───────────────────────────────
  it("T10: 570–690 spans existing booking => false", () => {
    const r = checkAvailability({
      now: NOW, blocked: false, bookings: defaultBookings(), start: 570, end: 690,
    });
    expect(isAvailable(r)).toBe(false);
  });

  // ── T11: fully contained in existing booking ─────────────────────────
  it("T11: 615–645 contained in existing => false", () => {
    const r = checkAvailability({
      now: NOW, blocked: false, bookings: defaultBookings(), start: 615, end: 645,
    });
    expect(isAvailable(r)).toBe(false);
  });

  // ── T12: exactly matches existing booking ────────────────────────────
  it("T12: 600–660 matches existing booking => false", () => {
    const r = checkAvailability({
      now: NOW, blocked: false, bookings: defaultBookings(), start: 600, end: 660,
    });
    expect(isAvailable(r)).toBe(false);
  });

  // ── T13: room is blocked ──────────────────────────────────────────────
  it("T13: 660–720 blocked=true => false", () => {
    const r = checkAvailability({
      now: NOW, blocked: true, bookings: defaultBookings(), start: 660, end: 720,
    });
    expect(isAvailable(r)).toBe(false);
  });

  // ── T14: no existing bookings ────────────────────────────────────────
  it("T14: 630–690 with empty bookings => true", () => {
    const r = checkAvailability({
      now: NOW, blocked: false, bookings: [], start: 630, end: 690,
    });
    expect(isAvailable(r)).toBe(true);
  });

  // ── T15 (edge): earliest valid start, one minute after now ───────────
  it("T15: 541–571 earliest valid start (now+1) => true", () => {
    const r = checkAvailability({
      now: NOW, blocked: false, bookings: defaultBookings(), start: 541, end: 571,
    });
    expect(isAvailable(r)).toBe(true);
  });

  // ── T16 (edge): exactly 120 min ending at midnight ────────────────────
  it("T16: 1320–1440 120 min ending at midnight => true", () => {
    const r = checkAvailability({
      now: NOW, blocked: false, bookings: defaultBookings(), start: 1320, end: 1440,
    });
    expect(isAvailable(r)).toBe(true);
  });

  it("T18: BUG-B — availability preserves unsorted bookings", () => {
    const bookings: Booking[] = [
      { start: 900, end: 960 },
      { start: 600, end: 660 },
    ];
    const snapshot = bookings.map((booking) => ({ ...booking }));

    // 12:00–13:00 is separated from both bookings, isolating mutation from BUG-A.
    const result = checkAvailability({
      now: NOW, blocked: false, bookings, start: 720, end: 780,
    });

    expect(result.kind).toBe("available");
    expect(bookings).toEqual(snapshot);
  });

  // ── T17: booking data is not modified after a check ──────────────────
  it("T17: bookings array and objects are unchanged after check", () => {
    const bookings: Booking[] = defaultBookings();
    const snapshot = JSON.stringify(bookings);

    // Run a mix of checks (available, unavailable, blocked) against the same array.
    checkAvailability({ now: NOW, blocked: false, bookings, start: 660, end: 720 });
    checkAvailability({ now: NOW, blocked: false, bookings, start: 630, end: 690 });
    checkAvailability({ now: NOW, blocked: true, bookings, start: 700, end: 760 });

    expect(JSON.stringify(bookings)).toBe(snapshot);
    // Also verify the array reference identity and element count are unchanged.
    expect(bookings).toHaveLength(1);
    expect(bookings[0].start).toBe(600);
    expect(bookings[0].end).toBe(660);
  });
});

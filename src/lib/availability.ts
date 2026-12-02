// Pure availability-checking logic for the Smart Campus Room Availability Checker.
// No React, no DOM, no I/O — safe to import and unit-test in isolation.

export interface Booking {
  readonly start: number; // integer minutes after midnight, 0..1440
  readonly end: number; // integer minutes after midnight, start < end <= 1440
}

export interface CheckInput {
  now: number; // integer minutes after midnight (fixed demo value)
  blocked: boolean;
  bookings: readonly Booking[]; // existing bookings, treated as read-only
  start: number; // candidate start, integer minutes
  end: number; // candidate end, integer minutes
}

export type ResultKind = "available" | "unavailable" | "invalid" | "neutral";

export type ReasonCode = "AVAILABLE" | "INVALID_TIME" | "PAST_START" | "TOO_LONG" | "BLOCKED" | "OVERLAP";

export interface CheckResult {
  reasonCode?: ReasonCode;
  kind: ResultKind;
  reason: string;
}

export const MAX_DURATION_MINUTES = 120;
export const MINUTES_PER_DAY = 1440;

/** Format an integer minute-of-day as HH:MM (24-hour). 1440 -> "24:00". */
export function formatMinutes(minutes: number): string {
  if (minutes === MINUTES_PER_DAY) return "24:00";
  const m = ((minutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const h = Math.floor(m / 60);
  const min = m % 60;
  return `${h.toString().padStart(2, "0")}:${min.toString().padStart(2, "0")}`;
}

/**
 * Parse a user-entered time string into integer minutes after midnight.
 *
 * Accepted format: one or two digit hour, colon, two digit minute ("H:MM" or "HH:MM").
 * The single special value "24:00" is accepted and maps to 1440. No silent normalization:
 * anything malformed or out of range returns an explicit error.
 */
export function parseTimeToMinutes(raw: string): { minutes?: number; error?: string } {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return { error: "Enter a time in HH:MM format (for example 09:00 or 24:00)." };
  }
  const match = trimmed.match(/^(\d{1,2}):([0-5]\d)$/);
  if (!match) {
    return { error: `“${trimmed}” is not a valid HH:MM time. Use 24-hour format, minutes 00–59.` };
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  // 24:00 is the only valid case where the hour is 24.
  if (hours === 24 && minutes === 0) {
    return { minutes: MINUTES_PER_DAY };
  }
  if (hours < 0 || hours > 23) {
    return { error: `Hour must be 00–23 (or 24 for 24:00). Got ${match[1]}.` };
  }
  return { minutes: hours * 60 + minutes };
}

/** True when a candidate interval overlaps an existing booking. Touching endpoints do not overlap. */
export function overlaps(start: number, end: number, booking: Booking): boolean {
  // Half-open intervals permit back-to-back bookings.
  return start < booking.end && end > booking.start;
}

/**
 * Validate and check availability for a candidate interval against fixed demo state.
 * Assumes `start` and `end` are already-parsed integers from parseTimeToMinutes.
 * Never mutates `bookings`.
 */
export function checkAvailability(input: CheckInput): CheckResult {
  const { now, blocked, bookings, start, end } = input;

  if (!Number.isInteger(start) || !Number.isInteger(end)) {
    return { kind: "invalid", reasonCode: "INVALID_TIME", reason: "Start and end times must be whole minutes." };
  }
  if (start < 0 || end > MINUTES_PER_DAY) {
    return {
      kind: "invalid", reasonCode: "INVALID_TIME",
      reason: `Times must be within 00:00–24:00. Got start=${formatMinutesSafe(start)}, end=${formatMinutesSafe(end)}.`,
    };
  }
  if (start >= end) {
    if (start === end) {
      return { kind: "invalid", reasonCode: "INVALID_TIME", reason: "Start and end are equal. End must be after start." };
    }
    return {
      kind: "invalid", reasonCode: "INVALID_TIME",
      reason: "Start is later than end. Enter the earlier time first.",
    };
  }
  if (start <= now) {
    return {
      kind: "unavailable", reasonCode: "PAST_START",
      reason: `Start time ${formatMinutes(start)} must be strictly later than the current time ${formatMinutes(now)}.`,
    };
  }
  const duration = end - start;
  if (duration > MAX_DURATION_MINUTES) {
    return {
      kind: "unavailable", reasonCode: "TOO_LONG",
      reason: `Requested duration is ${duration} minutes. The maximum allowed duration is ${MAX_DURATION_MINUTES} minutes. Please shorten your request to ${MAX_DURATION_MINUTES} minutes or less.`,
    };
  }

  if (blocked) {
    return {
      kind: "unavailable", reasonCode: "BLOCKED",
      reason: "The selected room is blocked and cannot be booked at any time.",
    };
  }

  const conflict = bookings.find((b) => overlaps(start, end, b));
  if (conflict) {
    return {
      kind: "unavailable", reasonCode: "OVERLAP",
      reason: `Overlaps an existing booking ${formatMinutes(conflict.start)}–${formatMinutes(conflict.end)}.`,
    };
  }

  return {
    kind: "available", reasonCode: "AVAILABLE",
    reason: `Available: ${formatMinutes(start)}–${formatMinutes(end)} does not overlap any existing booking.`,
  };
}

/** Defensive formatter for values that may be out of normal range during validation. */
function formatMinutesSafe(minutes: number): string {
  if (!Number.isFinite(minutes)) return "?";
  if (minutes < 0) return "before 00:00";
  if (minutes > MINUTES_PER_DAY) return "after 24:00";
  return formatMinutes(minutes);
}

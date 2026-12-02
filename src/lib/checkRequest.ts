import type { Room } from '@/data/rooms';
import { checkAvailability, parseTimeToMinutes, type CheckResult } from './availability';

export function checkRequest(room: Room, now: number, startRaw: string, endRaw: string) {
  const start = parseTimeToMinutes(startRaw);
  const end = parseTimeToMinutes(endRaw);
  const errors = { start: start.error, end: end.error };
  const result: CheckResult = start.minutes !== undefined && end.minutes !== undefined
    ? checkAvailability({ now, blocked: room.blocked, bookings: room.bookings, start: start.minutes, end: end.minutes })
    : { kind: 'invalid', reason: [start.error, end.error].filter(Boolean).join(' ') };
  return { errors, result };
}

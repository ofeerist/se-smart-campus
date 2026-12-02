import { checkAvailability, parseTimeToMinutes } from './availability';
import { DEMO_NOW, ROOMS } from '../data/rooms';

export const BOOKINGS = ROOMS[0].bookings;
export type Decision = { available: boolean; reasonCode: string; message: string; invalid: boolean };
export function checkPractice12(startText: string, durationText: string, blocked: boolean): Decision {
  const start = parseTimeToMinutes(startText).minutes;
  const duration = durationText.trim() ? Number(durationText) : NaN;
  if (start === undefined || !Number.isInteger(duration) || duration <= 0) {
    return { available: false, reasonCode: 'INVALID_TIME', message: 'Enter a valid start time and a positive whole number of minutes.', invalid: true };
  }
  const result = checkAvailability({ now: DEMO_NOW, bookings: BOOKINGS, blocked, start, end: start + duration });
  return { available: result.kind === 'available', reasonCode: result.reasonCode!, message: result.reason,
    invalid: ['INVALID_TIME', 'PAST_START', 'TOO_LONG'].includes(result.reasonCode!) };
}

// Fixed before either implementation; all times belong to the same fictional day.
export const CASES = [
  { id: 'T1', title: 'Free interval', start: '12:00', duration: '60', blocked: false, expected: 'AVAILABLE' },
  { id: 'T2', title: 'Overlap', start: '10:30', duration: '60', blocked: false, expected: 'OVERLAP' },
  { id: 'T3', title: 'Blocked room', start: '12:00', duration: '60', blocked: true, expected: 'BLOCKED' },
  { id: 'T4', title: 'Zero duration', start: '12:00', duration: '0', blocked: false, expected: 'INVALID_TIME' },
  { id: 'T5', title: '121 minutes', start: '12:00', duration: '121', blocked: false, expected: 'TOO_LONG' },
  { id: 'T6', title: 'Past start', start: '08:30', duration: '30', blocked: false, expected: 'PAST_START' },
  { id: 'T7', title: 'Adjacent interval', start: '11:00', duration: '60', blocked: false, expected: 'AVAILABLE' },
];

export function runPractice12Tests() {
  const before = JSON.stringify(BOOKINGS);
  const rows = CASES.map(c => { const result = checkPractice12(c.start, c.duration, c.blocked);
    const passed = result.reasonCode === c.expected && result.available === (c.expected === 'AVAILABLE') && result.invalid === ['INVALID_TIME', 'TOO_LONG', 'PAST_START'].includes(c.expected) && !!result.message;
    return { ...c, observed: result.reasonCode, passed };
  });
  return [...rows, { id: 'T8', title: 'Bookings unchanged after T1-T7', start: '-', duration: '-', blocked: false,
    expected: 'UNCHANGED', observed: JSON.stringify(BOOKINGS) === before ? 'UNCHANGED' : 'CHANGED', passed: JSON.stringify(BOOKINGS) === before }];
}

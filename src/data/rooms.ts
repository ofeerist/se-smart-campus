import type { Booking } from '../lib/availability';

export const DEMO_NOW = 540;
export const EQUIPMENT = ['Projector', 'Whiteboard', 'Computers'] as const;
export type Equipment = typeof EQUIPMENT[number];
export interface Room {
  readonly id: string;
  readonly name: string;
  readonly capacity: number;
  readonly equipment: readonly Equipment[];
  readonly blocked: boolean;
  readonly bookings: readonly Booking[];
}

// Fictional, same-day catalog. Freeze nested data to catch accidental writes at runtime.
export const ROOMS: readonly Room[] = Object.freeze([
  { id: 'A101', name: 'Campus Room A101', capacity: 12, equipment: ['Projector', 'Whiteboard'], blocked: false, bookings: [{ start: 600, end: 660 }] },
  { id: 'B202', name: 'Campus Room B202', capacity: 24, equipment: ['Projector', 'Computers'], blocked: false, bookings: [{ start: 660, end: 720 }] },
  { id: 'C303', name: 'Campus Room C303', capacity: 40, equipment: ['Projector', 'Whiteboard', 'Computers'], blocked: true, bookings: [{ start: 840, end: 900 }] },
  { id: 'D404', name: 'Campus Room D404', capacity: 8, equipment: ['Whiteboard'], blocked: false, bookings: [] },
].map(room => Object.freeze({
  ...room,
  equipment: Object.freeze(room.equipment as Equipment[]),
  bookings: Object.freeze(room.bookings.map(booking => Object.freeze(booking))),
})));

import { describe, it, expect } from 'vitest';
import { ROOMS, DEMO_NOW } from '@/data/rooms';
import { filterRooms } from './filterRooms';
import { checkRequest } from './checkRequest';

describe('Catalog and filtering', () => {
  it('has four unique, complete room records with independently owned bookings', () => {
    expect(ROOMS).toHaveLength(4);
    expect(new Set(ROOMS.map(room => room.id)).size).toBe(4);
    expect(new Set(ROOMS.map(room => room.bookings)).size).toBe(4);
    ROOMS.forEach(room => { expect(room.name).toBeTruthy(); expect(room.capacity).toBeGreaterThan(0); });
  });
  it('F1 includes exact capacity and excludes insufficient capacity', () => {
    expect(filterRooms(ROOMS, 12, []).map(room => room.id)).toEqual(['A101', 'B202', 'C303']);
    expect(filterRooms(ROOMS, 13, []).map(room => room.id)).toEqual(['B202', 'C303']);
  });
  it('F2 requires ALL selected equipment', () => {
    expect(filterRooms(ROOMS, 1, ['Projector', 'Whiteboard']).map(room => room.id)).toEqual(['A101', 'C303']);
  });
  it('combines capacity and equipment requirements', () => {
    expect(filterRooms(ROOMS, 20, ['Whiteboard']).map(room => room.id)).toEqual(['C303']);
  });
  it('empty equipment permits every capacity match', () => { expect(filterRooms(ROOMS, 1, [])).toHaveLength(4); });
  it('F4 returns no matches above maximum capacity', () => { expect(filterRooms(ROOMS, 41, [])).toEqual([]); });
  it.each([0, -1, 1.5, NaN, Infinity])('rejects invalid attendees %s', count => { expect(filterRooms(ROOMS, count, [])).toEqual([]); });
  it('F3 rejects blocked room even during a free interval', () => { expect(checkRequest(ROOMS[2], DEMO_NOW, '11:00', '12:00').result.kind).toBe('unavailable'); });
  it('uses the chosen room bookings', () => {
    expect(checkRequest(ROOMS[0], DEMO_NOW, '11:00', '12:00').result.kind).toBe('available');
    expect(checkRequest(ROOMS[1], DEMO_NOW, '11:00', '12:00').result.kind).toBe('unavailable');
  });
  it('filters and checks never mutate the deeply frozen catalog', () => {
    const snapshot = JSON.stringify(ROOMS);
    filterRooms(ROOMS, 12, ['Projector']);
    ROOMS.forEach(room => checkRequest(room, DEMO_NOW, '11:00', '12:00'));
    expect(JSON.stringify(ROOMS)).toBe(snapshot);
    expect(Object.isFrozen(ROOMS[0].bookings[0])).toBe(true);
  });
  it('returns field-specific parsing errors', () => {
    const check = checkRequest(ROOMS[0], DEMO_NOW, '9:3', '25:00');
    expect(check.result.kind).toBe('invalid');
    expect(check.errors.start).toBeTruthy(); expect(check.errors.end).toBeTruthy();
  });
});

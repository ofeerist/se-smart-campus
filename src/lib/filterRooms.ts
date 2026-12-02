import type { Equipment, Room } from '@/data/rooms';

export function validAttendees(attendees: number): boolean {
  return Number.isSafeInteger(attendees) && attendees > 0;
}

export function filterRooms(rooms: readonly Room[], attendees: number, required: readonly Equipment[]): readonly Room[] {
  if (!validAttendees(attendees)) return [];
  return rooms.filter(room => room.capacity >= attendees && required.every(item => room.equipment.includes(item)));
}

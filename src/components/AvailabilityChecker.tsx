import { useState } from 'react';
import { DEMO_NOW, EQUIPMENT, ROOMS, type Equipment } from '@/data/rooms';
import { formatMinutes, parseTimeToMinutes } from '@/lib/availability';
import { filterRooms, validAttendees } from '@/lib/filterRooms';
import { checkRequest } from '@/lib/checkRequest';
import TimeField from './TimeField';
import ResultBanner from './ResultBanner';
import AvailabilityExplanation from './AvailabilityExplanation';

export default function AvailabilityChecker() {
  const [attendeesRaw, setAttendeesRaw] = useState('1');
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [roomId, setRoomId] = useState(ROOMS[0].id);
  const [startRaw, setStartRaw] = useState('');
  const [endRaw, setEndRaw] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const attendees = Number(attendeesRaw);
  const matches = filterRooms(ROOMS, attendees, equipment);
  const room = matches.find(item => item.id === roomId) ?? matches[0];
  // Derived results always use the current room and inputs, including filter-driven changes.
  const check = submitted && room ? checkRequest(room, DEMO_NOW, startRaw, endRaw) : null;

  function changeRequirements(raw: string, required: Equipment[]) {
    const next = filterRooms(ROOMS, Number(raw), required);
    setAttendeesRaw(raw);
    setEquipment(required);
    setRoomId(next.find(item => item.id === room?.id)?.id ?? next[0]?.id ?? '');
  }

  return <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-10">
    <header className="mb-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Smart Campus</p>
      <h1 className="text-2xl font-bold">Room Availability Checker</h1>
      <p className="mt-2 text-sm text-slate-600">Find a room for your group. Fictional same-day data; current time is fixed at {formatMinutes(DEMO_NOW)}. Checks do not create bookings.</p>
    </header>
    <section aria-label="Room requirements" className="card mb-6 space-y-4 p-4">
      <h2 className="text-lg font-semibold">1. Find a room</h2>
      <label htmlFor="attendees" className="block text-sm font-medium">Attendees</label>
      <input id="attendees" type="number" min="1" step="1" value={attendeesRaw}
        onChange={event => changeRequirements(event.target.value, equipment)}
        aria-invalid={!validAttendees(attendees)} aria-describedby="attendees-help"
        className="w-full rounded-md border border-slate-300 px-3 py-2 sm:w-40" />
      <p id="attendees-help" className="text-sm text-slate-600">{validAttendees(attendees) ? 'Rooms must fit everyone in your group.' : 'Enter a positive whole number of attendees.'}</p>
      <fieldset><legend className="mb-2 text-sm font-medium">Required equipment (all selected items)</legend>
        <div className="flex flex-wrap gap-4">{EQUIPMENT.map(item => <label key={item} className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={equipment.includes(item)} onChange={event => changeRequirements(attendeesRaw,
            event.target.checked ? [...equipment, item] : equipment.filter(value => value !== item))} />{item}
        </label>)}</div>
      </fieldset>
      {room ? <>
        <label htmlFor="room" className="block text-sm font-medium">Room ({matches.length} matching)</label>
        <select id="room" value={room.id} onChange={event => setRoomId(event.target.value)} className="w-full rounded-md border border-slate-300 px-3 py-2">
          {matches.map(item => <option key={item.id} value={item.id}>{item.name} - {item.capacity} seats{item.blocked ? ' (Blocked)' : ''}</option>)}
        </select>
        <div className="rounded-md bg-slate-50 p-3 text-sm" aria-label="Room summary">
          <p className="font-semibold">{room.name} - {room.blocked ? 'Blocked' : 'Open'}</p>
          <p>{room.capacity} seats · {room.equipment.join(', ')}</p>
          <p className="mt-2">Existing bookings: {room.bookings.length ? room.bookings.map(booking => `${formatMinutes(booking.start)}–${formatMinutes(booking.end)}`).join(', ') : 'None'}</p>
        </div>
      </> : <p className="rounded-md bg-amber-50 p-3 text-sm">No rooms match. Reduce attendees or remove required equipment.</p>}
    </section>
    <form noValidate onSubmit={event => { event.preventDefault(); setSubmitted(true); }} className="space-y-4">
      <fieldset className="card space-y-4 p-4" disabled={!room}>
        <legend className="px-1 text-lg font-semibold">2. Check a time</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <TimeField id="start-time" label="Start time (HH:MM)" value={startRaw} onChange={setStartRaw} help="Must be strictly after 09:00." error={check?.errors.start} />
          <TimeField id="end-time" label="End time (HH:MM)" value={endRaw} onChange={setEndRaw} help="Maximum 120 minutes. Use 24:00 for midnight." error={check?.errors.end} />
        </div>
      </fieldset>
      <button type="submit" disabled={!room} className="w-full rounded-md bg-slate-800 px-4 py-3 font-semibold text-white hover:bg-slate-700 disabled:opacity-50 sm:w-auto">Check availability</button>
    </form>
    <section aria-label="Availability result" className="mt-6">
      <ResultBanner roomName={check ? room?.name : undefined} result={check?.result ?? { kind: 'neutral', reason: room ? 'Enter a start and end time, then choose Check availability. After checking, results refresh when your selections change.' : 'No rooms match your requirements. Adjust the filters to check availability.' }} />
      {check && room && check.result.reasonCode && !check.errors.start && !check.errors.end &&
        <AvailabilityExplanation key={JSON.stringify([room.id, startRaw, endRaw, attendeesRaw, equipment])}
          roomId={room.id} input={{ roomLabel: room.name,
            start: formatMinutes(parseTimeToMinutes(startRaw).minutes!),
            end: formatMinutes(parseTimeToMinutes(endRaw).minutes!),
            isAvailable: check.result.kind === 'available', reasonCode: check.result.reasonCode }} />}
    </section>
    <footer className="mt-8 text-center text-xs text-slate-500">Fictional demo · No bookings are saved</footer>
  </main>;
}

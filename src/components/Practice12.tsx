import { useState } from 'react';
import { checkPractice12, runPractice12Tests, type Decision } from '../lib/practice12';

export default function Practice12() {
  const [start, setStart] = useState('12:00');
  const [duration, setDuration] = useState('60');
  const [blocked, setBlocked] = useState(false);
  const [result, setResult] = useState<Decision>();
  const [tests, setTests] = useState<ReturnType<typeof runPractice12Tests>>();
  return <main className="max-w-4xl mx-auto p-5 sm:p-10">
    <p className="text-sm font-bold text-teal-700 tracking-widest">SMART CAMPUS / PRACTICE 12</p>
    <h1 className="text-3xl font-bold mt-3">Room availability</h1>
    <p className="mt-3 text-slate-600">Code-based implementation · Campus Room A101</p>
    <section className="rounded-xl bg-white p-6 mt-6 border border-slate-200">
      <h2 className="font-bold text-lg">One room. A clear decision.</h2>
      <p className="mt-2">Fictional same-day clock: <strong>09:00</strong>. Existing booking: <strong>10:00–11:00</strong>.</p>
      <p className="text-slate-500 mt-1">Intervals may touch. Checks never create or change bookings.</p>
      <form className="mt-6" noValidate onSubmit={e => { e.preventDefault(); setResult(checkPractice12(start, duration, blocked)); }}>
        <div className="grid sm:grid-cols-2 gap-5">
          <label className="font-medium">Start time (HH:MM)<input className="block border rounded p-3 mt-2 w-full" value={start} onChange={e=>{setStart(e.target.value);setResult(undefined);}} /></label>
          <label className="font-medium">Duration (minutes)<input className="block border rounded p-3 mt-2 w-full" inputMode="numeric" value={duration} onChange={e=>{setDuration(e.target.value);setResult(undefined);}} /></label>
        </div>
        <label className="flex items-center gap-3 my-5"><input type="checkbox" checked={blocked} onChange={e=>{setBlocked(e.target.checked);setResult(undefined);}} />Room blocked</label>
        <button className="bg-teal-700 text-white rounded px-5 py-3 font-semibold">Check availability</button>
      </form>
      <div role="status" className="mt-5 rounded-lg bg-slate-50 border p-4">
        <strong>{!result ? 'Ready to check' : result.invalid ? 'Validation error' : result.available ? 'Available' : 'Unavailable'}</strong>
        <p className="mt-2">{result?.message ?? 'Choose a future start and a duration from 1 to 120 minutes.'}</p>
        {result && <code className="block mt-2 text-sm">{result.reasonCode} · available: {String(result.available)}</code>}
      </div>
    </section>
    <section className="rounded-xl bg-white border p-6 mt-5">
      <div className="flex flex-wrap justify-between gap-3"><h2 className="font-bold text-lg">Shared acceptance tests</h2><button className="underline text-teal-700" onClick={()=>setTests(runPractice12Tests())}>Run T1–T8</button></div>
      {tests && <><p className="my-3 font-semibold">{tests.filter(t=>t.passed).length} / 8 passed</p><div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead><tr><th>Case</th><th>Expected</th><th>Observed</th><th>Result</th></tr></thead><tbody>{tests.map(t=><tr className="border-t" key={t.id}><td className="py-3">{t.id} {t.title}</td><td>{t.expected}</td><td>{t.observed}</td><td>{t.passed?'PASS':'FAIL'}</td></tr>)}</tbody></table></div></>}
    </section>
    <p className="text-sm text-slate-500 mt-5">No personal data · No database · No AI explanation required</p>
    <a className="underline text-sm" href="/">Previous practice</a>
  </main>;
}

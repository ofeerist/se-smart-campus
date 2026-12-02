import type { CheckResult } from '@/lib/availability';
const styles = {
  available: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  unavailable: 'border-rose-300 bg-rose-50 text-rose-900',
  invalid: 'border-amber-300 bg-amber-50 text-amber-900',
  neutral: 'border-slate-200 bg-slate-50 text-slate-700',
};
const titles = { available: 'Available', unavailable: 'Unavailable', invalid: 'Could not check availability', neutral: 'Ready to check' };
export default function ResultBanner({ result, roomName }: { result: CheckResult; roomName?: string }) {
  return <div role="status" aria-live="polite" className={`rounded-lg border p-4 ${styles[result.kind]}`}>
    <p className="font-semibold">{titles[result.kind]}{roomName ? ` - ${roomName}` : ''}</p>
    <p className="text-sm">{result.reason}</p>
  </div>;
}

import { useEffect, useRef, useState } from 'react';
import { fallbackExplanation, validateExplanation, type ExplanationInput } from '@/lib/explanation';

export default function AvailabilityExplanation({ roomId, input }: { roomId: string; input: ExplanationInput }) {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ explanation: string; mode: string } | null>(null);
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);

  async function requestExplanation() {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setPending(true);
    const timer = setTimeout(() => controller.abort(), 3000);
    try {
      const response = await fetch('/api/explain', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
        body: JSON.stringify({ roomId, start: input.start, end: input.end }),
      });
      if (!response.ok) throw new Error('Explanation unavailable');
      const body = await response.json();
      if (body.mode !== 'mock' && body.mode !== 'fallback') throw new Error('Invalid mode');
      setResult({ explanation: validateExplanation({ explanation: body.explanation }, input), mode: body.mode });
    } catch {
      setResult({ explanation: fallbackExplanation(input), mode: 'fallback' });
    } finally {
      clearTimeout(timer);
      active.current = null;
      setPending(false);
    }
  }
  return <div className="mt-4 rounded-md border border-slate-200 p-4">
    <button type="button" disabled={pending} onClick={requestExplanation}
      className="rounded-md bg-slate-800 px-4 py-2 text-white disabled:opacity-50">
      {pending ? 'Explaining…' : 'Explain availability'}
    </button>
    <p className="mt-2 text-xs text-slate-500">Demo explanations use a mock adapter (no live AI).</p>
    <div aria-live="polite" aria-busy={pending}>
      {result && <><p className="mt-3">{result.explanation}</p>
        <p className="mt-1 text-xs text-slate-500">{result.mode === 'fallback' ? 'Explanation service unavailable. Showing a rule-based explanation.' : 'Mock explanation'}</p></>}
    </div>
  </div>;
}

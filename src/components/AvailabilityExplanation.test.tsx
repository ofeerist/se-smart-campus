import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import AvailabilityChecker from './AvailabilityChecker';
import { fallbackExplanation } from '@/lib/explanation';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.useRealTimers(); });
function setup() {
  render(<AvailabilityChecker />);
  fireEvent.change(screen.getByLabelText('Start time (HH:MM)'), { target: { value: '11:00' } });
  fireEvent.change(screen.getByLabelText('End time (HH:MM)'), { target: { value: '12:00' } });
  fireEvent.click(screen.getByText('Check availability'));
}
it('requests explanations only on demand and labels mock output', async () => {
  const explanation = fallbackExplanation({ roomLabel: 'Campus Room A101', start: '11:00', end: '12:00', isAvailable: true, reasonCode: 'AVAILABLE' });
  const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ explanation, mode: 'mock' }) });
  vi.stubGlobal('fetch', fetcher); setup();
  expect(fetcher).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('Explain availability'));
  expect(await screen.findByText(explanation)).toBeInTheDocument();
  expect(screen.getByText('Mock explanation')).toBeInTheDocument();
  expect(fetcher.mock.calls[0][1].body).toBe(JSON.stringify({ roomId: 'A101', start: '11:00', end: '12:00' }));
});
it('keeps the authoritative result when the service fails', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline'))); setup();
  fireEvent.click(screen.getByText('Explain availability'));
  expect(await screen.findByText(/service unavailable/)).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Available - Campus Room A101');
});
it('discards late explanations after a room change', async () => {
  let finish!: (value: unknown) => void;
  vi.stubGlobal('fetch', vi.fn(() => new Promise(resolve => { finish = resolve; }))); setup();
  fireEvent.click(screen.getByText('Explain availability'));
  expect(screen.getByText('Explaining…')).toBeDisabled();
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'B202' } });
  await act(async () => { finish({ ok: false }); });
  expect(screen.queryByText(/service unavailable/)).not.toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Unavailable - Campus Room B202');
});
it('does not offer explanations for malformed times', () => {
  setup();
  fireEvent.change(screen.getByLabelText('Start time (HH:MM)'), { target: { value: 'bad' } });
  expect(screen.queryByText('Explain availability')).not.toBeInTheDocument();
});

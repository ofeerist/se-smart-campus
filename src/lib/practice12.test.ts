import { describe, expect, it } from 'vitest';
import { checkPractice12, runPractice12Tests } from './practice12';

describe('Practice 12 shared contract', () => {
  for (const row of runPractice12Tests()) it(`${row.id}: ${row.title}`, () => expect(row.passed).toBe(true));
  it.each(['', 'NaN', '1.5', '-1', '<img src=x onerror=alert(1)>'])('rejects malformed duration %s', d => {
    expect(checkPractice12('12:00', d, false).invalid).toBe(true);
  });
  it('allows 120 minutes and rejects current time', () => {
    expect(checkPractice12('12:00', '120', false).available).toBe(true);
    expect(checkPractice12('09:00', '30', false).reasonCode).toBe('PAST_START');
  });
  it('rejects crossing midnight and invalid start', () => {
    expect(checkPractice12('23:30', '60', false).invalid).toBe(true);
    expect(checkPractice12('<script>alert(1)</script>', '60', false).invalid).toBe(true);
  });
});

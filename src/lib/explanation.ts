import type { ReasonCode } from './availability';

export interface ExplanationInput {
  roomLabel: string;
  start: string;
  end: string;
  isAvailable: boolean;
  reasonCode: ReasonCode;
}
export const EXPLANATION_LIMIT = 400;
const reasons: Record<ReasonCode, string> = {
  AVAILABLE: 'The selected time does not overlap any existing booking and meets the booking rules.',
  INVALID_TIME: 'The end time must be later than the start time.',
  PAST_START: 'The start must be strictly after the demo clock of 09:00.',
  TOO_LONG: 'A booking can last at most 120 minutes.',
  BLOCKED: 'This room is blocked for bookings.',
  OVERLAP: 'The selected time overlaps an existing booking.',
};
export function fallbackExplanation(input: ExplanationInput): string {
  return `${input.roomLabel} is ${input.isAvailable ? 'available' : 'unavailable'} for ${input.start}–${input.end}. ${reasons[input.reasonCode]}`;
}
// A deliberately strict classroom contract: only grounded, approved wording is accepted.
// A future free-form adapter needs a stronger semantic validator before relaxing this.
export function validateExplanation(value: unknown, input: ExplanationInput): string {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).length !== 1 || !('explanation' in value) ||
      typeof value.explanation !== 'string' || value.explanation.length > EXPLANATION_LIMIT ||
      value.explanation !== fallbackExplanation(input)) {
    throw new Error('Invalid explanation');
  }
  return value.explanation;
}

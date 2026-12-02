import { describe, it, expect } from 'vitest';
import { ACCEPTANCE_CASES } from './acceptanceChecks';
describe('Legacy acceptance scenarios', () => {
  for (const scenario of ACCEPTANCE_CASES) {
    it(scenario.name, () => { expect(scenario.run().passed).toBe(true); });
  }
});

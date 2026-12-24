import { beforeAll, describe, expect, it } from 'vitest';

import { buildScenarioCurrencyCode } from './buildScenarioCurrencyCode.js';

describe(buildScenarioCurrencyCode, () => {
  describe('when called twice', () => {
    let firstResult: string;
    let secondResult: string;

    beforeAll(() => {
      firstResult = buildScenarioCurrencyCode();
      secondResult = buildScenarioCurrencyCode();
    });

    it('should return 32 lowercase letters', () => {
      expect(firstResult).toMatch(/^[a-p]{32}$/);
    });

    it('should return a different code each time', () => {
      expect(firstResult).not.toBe(secondResult);
    });
  });
});

import { beforeAll, describe, expect, it } from 'vitest';

import { buildBelowTest } from './buildBelowTest.js';

describe(buildBelowTest, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildBelowTest(1_600n);
    });

    it('should return a test that excludes the limit', () => {
      expect(result).toStrictEqual({
        $case: 'number',
        number: { to: { decimals: 0, value: 1_600n } },
      });
    });
  });
});

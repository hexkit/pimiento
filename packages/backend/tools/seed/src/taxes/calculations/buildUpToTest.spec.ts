import { beforeAll, describe, expect, it } from 'vitest';

import { buildUpToTest } from './buildUpToTest.js';

describe(buildUpToTest, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildUpToTest(11n);
    });

    it('should return a test that includes the maximum', () => {
      expect(result).toStrictEqual({
        $case: 'number',
        number: { to: { decimals: 2, value: 11_01n } },
      });
    });
  });
});

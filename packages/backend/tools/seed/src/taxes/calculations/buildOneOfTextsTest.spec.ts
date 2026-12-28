import { beforeAll, describe, expect, it } from 'vitest';

import { buildOneOfTextsTest } from './buildOneOfTextsTest.js';

describe(buildOneOfTextsTest, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildOneOfTextsTest('petrol', 'diesel');
    });

    it('should return a test of the texts', () => {
      expect(result).toStrictEqual({
        $case: 'text',
        text: { negated: false, values: ['petrol', 'diesel'] },
      });
    });
  });
});

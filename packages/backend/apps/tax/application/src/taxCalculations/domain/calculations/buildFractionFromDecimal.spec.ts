import { beforeAll, describe, expect, it } from 'vitest';

import { buildFractionFromDecimal } from './buildFractionFromDecimal.js';

describe(buildFractionFromDecimal, () => {
  describe('having a decimal', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildFractionFromDecimal({ decimals: 2, value: 150n });
      });

      it('should return the same number', () => {
        expect(result).toStrictEqual({ denominator: 2n, numerator: 3n });
      });
    });
  });
});

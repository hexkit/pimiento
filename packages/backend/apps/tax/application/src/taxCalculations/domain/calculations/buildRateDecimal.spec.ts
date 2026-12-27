import { beforeAll, describe, expect, it } from 'vitest';

import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type Fraction } from '../models/Fraction.js';
import { buildRateDecimal } from './buildRateDecimal.js';

describe(buildRateDecimal, () => {
  describe.each<[string, Fraction, Decimal]>([
    ['a fifth', { denominator: 5n, numerator: 1n }, { decimals: 1, value: 2n }],
    ['zero', { denominator: 1n, numerator: 0n }, { decimals: 0, value: 0n }],
    [
      'two thirds',
      { denominator: 3n, numerator: 2n },
      { decimals: 8, value: 66_666_667n },
    ],
  ])('having %s', (_: string, rateFixture: Fraction, expected: Decimal) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildRateDecimal(rateFixture);
      });

      it('should return the shortest decimal', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});

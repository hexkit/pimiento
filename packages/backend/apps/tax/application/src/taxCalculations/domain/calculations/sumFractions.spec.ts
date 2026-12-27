import { beforeAll, describe, expect, it } from 'vitest';

import { type Fraction } from '../models/Fraction.js';
import { sumFractions } from './sumFractions.js';

describe(sumFractions, () => {
  describe.each<[string, Fraction[], Fraction]>([
    ['no fractions', [], { denominator: 1n, numerator: 0n }],
    [
      'three thirds',
      [
        { denominator: 3n, numerator: 1n },
        { denominator: 3n, numerator: 1n },
        { denominator: 3n, numerator: 1n },
      ],
      { denominator: 1n, numerator: 1n },
    ],
  ])(
    'having %s',
    (_: string, fractionsFixture: Fraction[], expected: Fraction) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = sumFractions(fractionsFixture);
        });

        it('should return the sum', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

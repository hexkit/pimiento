import { beforeAll, describe, expect, it } from 'vitest';

import { type Fraction } from '../models/Fraction.js';
import { compareFractions } from './compareFractions.js';

describe(compareFractions, () => {
  describe.each<[string, Fraction, Fraction, number]>([
    [
      'a lower number first',
      { denominator: 3n, numerator: 1n },
      { denominator: 2n, numerator: 1n },
      -1,
    ],
    [
      'the same number twice',
      { denominator: 3n, numerator: 1n },
      { denominator: 3n, numerator: 1n },
      0,
    ],
    [
      'a higher number first',
      { denominator: 3n, numerator: -1n },
      { denominator: 2n, numerator: -1n },
      1,
    ],
  ])(
    'having %s',
    (
      _: string,
      firstFixture: Fraction,
      secondFixture: Fraction,
      expected: number,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = compareFractions(firstFixture, secondFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

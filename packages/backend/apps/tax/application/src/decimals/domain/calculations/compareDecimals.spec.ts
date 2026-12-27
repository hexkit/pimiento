import { beforeAll, describe, expect, it } from 'vitest';

import { type Decimal } from '../models/Decimal.js';
import { compareDecimals } from './compareDecimals.js';

describe(compareDecimals, () => {
  describe.each<[string, Decimal, Decimal, number]>([
    [
      'equal numbers with other decimals',
      { decimals: 1, value: 15n },
      { decimals: 3, value: 1500n },
      0,
    ],
    [
      'a lower number first',
      { decimals: 2, value: 199n },
      { decimals: 0, value: 2n },
      -1,
    ],
    [
      'a higher number first',
      { decimals: 0, value: 2n },
      { decimals: 2, value: 199n },
      1,
    ],
  ])(
    'having %s',
    (
      _: string,
      firstFixture: Decimal,
      secondFixture: Decimal,
      expected: number,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = compareDecimals(firstFixture, secondFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

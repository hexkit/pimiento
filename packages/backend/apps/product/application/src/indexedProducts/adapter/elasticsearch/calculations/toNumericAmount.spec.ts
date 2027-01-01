import { beforeAll, describe, expect, it } from 'vitest';

import { type PriceAmount } from '../../../../prices/domain/models/PriceAmount.js';
import { toNumericAmount } from './toNumericAmount.js';

describe(toNumericAmount, () => {
  describe.each<[string, PriceAmount, number]>([
    ['no decimals', { decimals: 0, value: 1500n }, 1500],
    ['two decimals', { decimals: 2, value: 1999n }, 19.99],
    ['more decimals than digits', { decimals: 3, value: 5n }, 0.005],
  ])(
    'having an amount with %s',
    (_: string, amountFixture: PriceAmount, expected: number) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = toNumericAmount(amountFixture);
        });

        it(`should return ${expected.toString()}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

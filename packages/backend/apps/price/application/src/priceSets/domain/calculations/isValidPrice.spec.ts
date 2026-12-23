import { beforeAll, describe, expect, it } from 'vitest';

import { PriceFixtures } from '../../application/fixtures/PriceFixtures.js';
import { type Price } from '../models/Price.js';
import { isValidPrice } from './isValidPrice.js';

describe(isValidPrice, () => {
  describe.each<[string, Price, boolean]>([
    ['a price', PriceFixtures.any, true],
    ['a price with value zero', PriceFixtures.withValueZero, true],
    ['a price with a negative value', PriceFixtures.withValueNegative, false],
    [
      'a price with negative decimals',
      PriceFixtures.withDecimalsNegative,
      false,
    ],
    [
      'a price with decimals above the maximum',
      PriceFixtures.withDecimalsAboveMaximum,
      false,
    ],
    [
      'a price with an uppercase currency code',
      PriceFixtures.withCurrencyCodeUppercase,
      false,
    ],
  ])('having %s', (_: string, priceFixture: Price, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isValidPrice(priceFixture);
      });

      it(`should return ${String(expected)}`, () => {
        expect(result).toBe(expected);
      });
    });
  });
});

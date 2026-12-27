import { beforeAll, describe, expect, it } from 'vitest';

import { TaxableOrderInvalidError } from '../models/TaxableOrderInvalidError.js';
import { buildAmount } from './buildAmount.js';

const HIGHEST_VALUE_FIXTURE: bigint = 9223372036854775807n;
const LOWEST_VALUE_FIXTURE: bigint = -9223372036854775808n;

describe(buildAmount, () => {
  describe.each<[string, bigint]>([
    ['zero', 0n],
    ['the highest value', HIGHEST_VALUE_FIXTURE],
    ['the lowest value', LOWEST_VALUE_FIXTURE],
  ])('having %s', (_: string, valueFixture: bigint) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildAmount(valueFixture, 2);
      });

      it('should return a decimal', () => {
        expect(result).toStrictEqual({ decimals: 2, value: valueFixture });
      });
    });
  });

  describe.each<[string, bigint]>([
    ['a value above the highest one', HIGHEST_VALUE_FIXTURE + 1n],
    ['a value below the lowest one', LOWEST_VALUE_FIXTURE - 1n],
  ])('having %s', (_: string, valueFixture: bigint) => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          buildAmount(valueFixture, 2);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw a TaxableOrderInvalidError', () => {
        expect(TaxableOrderInvalidError.is(thrown)).toBe(true);
      });
    });
  });
});

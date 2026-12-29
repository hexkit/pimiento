import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxDecimal } from '@pimiento/backend-http';

import { describeTaxAmount } from './describeTaxAmount.ts';

describe(describeTaxAmount, () => {
  describe.each<[string, TaxDecimal, string]>([
    ['an amount', { decimals: 2, value: 1050 }, '10.50 EUR'],
  ])('having %s', (_: string, inputFixture: TaxDecimal, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = describeTaxAmount(inputFixture, 'eur');
      });

      it('should return the amount with its currency', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});

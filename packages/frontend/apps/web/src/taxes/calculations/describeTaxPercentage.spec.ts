import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxDecimal } from '@pimiento/backend-http';

import { describeTaxPercentage } from './describeTaxPercentage.ts';

describe(describeTaxPercentage, () => {
  describe.each<[string, TaxDecimal, string]>([
    ['a whole percentage', { decimals: 2, value: 20 }, '20%'],
    ['only trailing zeros', { decimals: 4, value: 2000 }, '20%'],
    ['some trailing zeros', { decimals: 5, value: 5200 }, '5.2%'],
    ['no trailing zeros', { decimals: 5, value: 5205 }, '5.205%'],
    ['zero', { decimals: 4, value: 0 }, '0%'],
  ])(
    'having %s',
    (_: string, percentageFixture: TaxDecimal, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeTaxPercentage(percentageFixture);
        });

        it('should return the percentage without trailing zeros', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

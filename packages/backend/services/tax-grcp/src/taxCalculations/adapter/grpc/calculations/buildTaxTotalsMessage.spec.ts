import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxTotals } from '@pimiento/backend-tax-application';

import { buildTaxTotalsMessage } from './buildTaxTotalsMessage.js';

describe(buildTaxTotalsMessage, () => {
  describe.each<[string, TaxTotals, unknown]>([
    [
      'no subtotals',
      {
        grossAmount: { decimals: 2, value: 21n },
        netAmount: { decimals: 2, value: 21n },
        payableAmount: { decimals: 2, value: 21n },
        subtotals: [],
        withheldAmount: { decimals: 2, value: 21n },
      },
      {
        grossAmount: { decimals: 2, value: 21n },
        netAmount: { decimals: 2, value: 21n },
        payableAmount: { decimals: 2, value: 21n },
        subtotals: [],
        withheldAmount: { decimals: 2, value: 21n },
      },
    ],
  ])('having %s', (_: string, totalsFixture: TaxTotals, expected: unknown) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildTaxTotalsMessage(totalsFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});

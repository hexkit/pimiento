import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxNumberRange } from '@pimiento/backend-http';

import { formatPriceAmount } from '../../prices/calculations/formatPriceAmount.ts';
import { describeTaxNumberRange } from './describeTaxNumberRange.ts';

describe(describeTaxNumberRange, () => {
  describe.each<[string, TaxNumberRange, string]>([
    [
      'both ends',
      { from: { decimals: 0, value: 5 }, to: { decimals: 0, value: 8 } },
      '5 or more and under 8',
    ],
    [
      'only a start',
      { from: { decimals: 0, value: 5 }, to: null },
      '5 or more',
    ],
    ['only an end', { from: null, to: { decimals: 0, value: 8 } }, 'under 8'],
    ['no end', { from: null, to: null }, 'any'],
  ])(
    'having %s',
    (_: string, inputFixture: TaxNumberRange, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeTaxNumberRange(inputFixture, formatPriceAmount);
        });

        it('should describe the range', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

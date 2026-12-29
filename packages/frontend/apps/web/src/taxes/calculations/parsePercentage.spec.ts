import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxDecimal } from '@pimiento/backend-http';

import { parsePercentage } from './parsePercentage.ts';

describe(parsePercentage, () => {
  describe.each<[string, string, TaxDecimal | undefined]>([
    ['a whole percentage', '21', { decimals: 2, value: 21 }],
    ['one decimal', '5.2', { decimals: 3, value: 52 }],
    ['zero', '0', { decimals: 2, value: 0 }],
    ['a percentage below one', '0.5', { decimals: 3, value: 5 }],
    ['6 decimals', '1.123456', { decimals: 8, value: 1123456 }],
    ['trailing zeros', '5.20', { decimals: 4, value: 520 }],
    ['surrounding spaces', ' 21 ', { decimals: 2, value: 21 }],
    ['7 decimals', '1.1234567', undefined],
    ['a negative percentage', '-1', undefined],
    ['a decimal comma', '5,2', undefined],
    ['a percent sign', '5%', undefined],
    ['no text', '', undefined],
    ['a percentage above the safe integers', '9007199254740992', undefined],
  ])(
    'having %s',
    (_: string, inputFixture: string, expected: TaxDecimal | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = parsePercentage(inputFixture);
        });

        it('should return the rate', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

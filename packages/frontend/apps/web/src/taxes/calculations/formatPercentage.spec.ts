import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxDecimal } from '@pimiento/backend-http';

import { formatPercentage } from './formatPercentage.ts';
import { parsePercentage } from './parsePercentage.ts';

describe(formatPercentage, () => {
  describe.each<[string, TaxDecimal, string]>([
    ['a whole percentage', { decimals: 2, value: 21 }, '21'],
    ['one decimal', { decimals: 3, value: 52 }, '5.2'],
    ['a percentage below one', { decimals: 4, value: 5 }, '0.05'],
    ['trailing zeros', { decimals: 4, value: 520 }, '5.20'],
    ['8 decimals', { decimals: 8, value: 1123456 }, '1.123456'],
    ['no decimals', { decimals: 0, value: 1 }, '100'],
    ['1 decimal', { decimals: 1, value: 5 }, '50'],
    ['zero without decimals', { decimals: 0, value: 0 }, '0'],
  ])('having %s', (_: string, inputFixture: TaxDecimal, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = formatPercentage(inputFixture);
      });

      it('should return the percentage', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });

  describe.each<[string]>([
    ['0'],
    ['5.2'],
    ['21'],
    ['5.20'],
    ['0.000001'],
    ['99.123456'],
  ])('having the parsed percentage %s', (percentageFixture: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        const rate: TaxDecimal | undefined = parsePercentage(percentageFixture);

        result = rate === undefined ? undefined : formatPercentage(rate);
      });

      it('should return the same percentage', () => {
        expect(result).toBe(percentageFixture);
      });
    });
  });
});

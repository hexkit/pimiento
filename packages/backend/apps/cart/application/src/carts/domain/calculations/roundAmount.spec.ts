import { beforeAll, describe, expect, it } from 'vitest';

import { type MoneyAmount } from '../models/MoneyAmount.js';
import { roundAmount } from './roundAmount.js';

describe(roundAmount, () => {
  describe.each<[string, MoneyAmount, number, MoneyAmount]>([
    [
      'fewer decimals than the currency',
      { decimals: 1, value: 105n },
      2,
      { decimals: 2, value: 1050n },
    ],
    [
      'the decimals of the currency',
      { decimals: 2, value: 1050n },
      2,
      { decimals: 2, value: 1050n },
    ],
    [
      'less than half of a cent',
      { decimals: 3, value: 10504n },
      2,
      { decimals: 2, value: 1050n },
    ],
    [
      'half of a cent',
      { decimals: 3, value: 10505n },
      2,
      { decimals: 2, value: 1051n },
    ],
    [
      'more than half of a cent',
      { decimals: 3, value: 4377n },
      2,
      { decimals: 2, value: 438n },
    ],
    [
      'a currency without decimals',
      { decimals: 2, value: 1050n },
      0,
      { decimals: 0, value: 11n },
    ],
  ])(
    'having %s',
    (
      _: string,
      amountFixture: MoneyAmount,
      decimalsFixture: number,
      expected: MoneyAmount,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = roundAmount(amountFixture, decimalsFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

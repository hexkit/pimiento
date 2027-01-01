import { beforeAll, describe, expect, it } from 'vitest';

import { type MoneyAmount } from '../models/MoneyAmount.js';
import { isTooLargeAmount } from './isTooLargeAmount.js';

const LARGEST_FIXTURE: MoneyAmount = { decimals: 2, value: 9007199254740991n };

describe(isTooLargeAmount, () => {
  describe.each<[string, MoneyAmount | null, boolean]>([
    ['no amount', null, false],
    ['the largest amount', LARGEST_FIXTURE, false],
    ['a larger amount', { decimals: 2, value: 9007199254740992n }, true],
  ])(
    'having %s',
    (_: string, amountFixture: MoneyAmount | null, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isTooLargeAmount(amountFixture);
        });

        it('should tell whether the HTTP API cannot carry it', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

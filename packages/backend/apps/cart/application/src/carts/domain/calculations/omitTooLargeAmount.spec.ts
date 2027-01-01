import { beforeAll, describe, expect, it } from 'vitest';

import { type MoneyAmount } from '../models/MoneyAmount.js';
import { omitTooLargeAmount } from './omitTooLargeAmount.js';

const LARGEST_FIXTURE: MoneyAmount = { decimals: 2, value: 9007199254740991n };

describe(omitTooLargeAmount, () => {
  describe.each<[string, MoneyAmount | null, MoneyAmount | null]>([
    ['no amount', null, null],
    ['the largest amount', LARGEST_FIXTURE, LARGEST_FIXTURE],
    ['a larger amount', { decimals: 2, value: 9007199254740992n }, null],
  ])(
    'having %s',
    (
      _: string,
      amountFixture: MoneyAmount | null,
      expected: MoneyAmount | null,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = omitTooLargeAmount(amountFixture);
        });

        it('should return only an amount that the HTTP API can carry', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

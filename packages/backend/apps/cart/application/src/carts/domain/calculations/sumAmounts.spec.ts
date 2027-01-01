import { beforeAll, describe, expect, it } from 'vitest';

import { type MoneyAmount } from '../models/MoneyAmount.js';
import { sumAmounts } from './sumAmounts.js';

describe(sumAmounts, () => {
  describe.each<[string, (MoneyAmount | null)[], MoneyAmount | null]>([
    ['no amounts', [], { decimals: 2, value: 0n }],
    [
      'two amounts',
      [
        { decimals: 2, value: 2100n },
        { decimals: 2, value: 495n },
      ],
      { decimals: 2, value: 2595n },
    ],
    ['an unknown amount', [{ decimals: 2, value: 2100n }, null], null],
  ])(
    'having %s',
    (
      _: string,
      amountsFixture: (MoneyAmount | null)[],
      expected: MoneyAmount | null,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = sumAmounts(amountsFixture, 2);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

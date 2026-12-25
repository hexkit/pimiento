import { beforeAll, describe, expect, it } from 'vitest';

import { buildPrices } from './buildPrices.js';

describe(buildPrices, () => {
  describe('having cents of every currency', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildPrices({ eur: 1_050n, gbp: 0n, usd: 1_200n });
      });

      it('should return one price per currency', () => {
        expect(result).toStrictEqual([
          { currencyCode: 'eur', decimals: 2, value: 1_050n },
          { currencyCode: 'gbp', decimals: 2, value: 0n },
          { currencyCode: 'usd', decimals: 2, value: 1_200n },
        ]);
      });
    });
  });
});

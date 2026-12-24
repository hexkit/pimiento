import { beforeAll, describe, expect, it } from 'vitest';

import { buildCentsPriceSet } from './buildCentsPriceSet.js';

describe(buildCentsPriceSet, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildCentsPriceSet('usd', 1050);
    });

    it('should return a price set with one price of 2 decimals', () => {
      expect(result).toStrictEqual({
        prices: [{ currencyCode: 'usd', decimals: 2, value: 1050 }],
      });
    });
  });
});

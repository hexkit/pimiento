import { beforeAll, describe, expect, it } from 'vitest';

import { PriceFixtures } from '../../../prices/application/fixtures/PriceFixtures.js';
import { CartFixtures } from '../../application/fixtures/CartFixtures.js';
import { ResolvedCartFixtures } from '../../application/fixtures/ResolvedCartFixtures.js';
import { resolveNewCart } from './resolveNewCart.js';

describe(resolveNewCart, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = resolveNewCart({
        countryCode: CartFixtures.any.countryCode,
        createdAt: CartFixtures.any.createdAt,
        currency: PriceFixtures.anyCurrency,
        id: CartFixtures.any.id,
        storeId: CartFixtures.any.storeId,
        userId: CartFixtures.any.userId,
      });
    });

    it('should return an empty cart in its currency', () => {
      expect(result).toStrictEqual(ResolvedCartFixtures.new);
    });
  });
});

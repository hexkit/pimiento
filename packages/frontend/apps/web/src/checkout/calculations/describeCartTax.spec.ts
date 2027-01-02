import { beforeAll, describe, expect, it } from 'vitest';

import { type CartTax } from '@pimiento/backend-http';

import { CheckoutFixtures } from '../fixtures/CheckoutFixtures.ts';
import { describeCartTax } from './describeCartTax.ts';

describe(describeCartTax, () => {
  describe.each<[string, CartTax, string]>([
    ['a tax in the prices', CheckoutFixtures.includedTax, 'Includes IVA 23%'],
    [
      'a tax on top of the prices',
      { ...CheckoutFixtures.includedTax, isIncluded: false },
      'Plus IVA 23%',
    ],
    ['a fixed amount', CheckoutFixtures.addedFee, 'Plus Delivery fee'],
    [
      'a tax that the shopper withholds',
      CheckoutFixtures.withheldTax,
      'Less Retention 1.5%',
    ],
  ])('having %s', (_: string, taxFixture: CartTax, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = describeCartTax(taxFixture);
      });

      it('should say what it does to the total', () => {
        expect(result).toBe(expected);
      });
    });
  });
});

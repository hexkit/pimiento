import { beforeAll, describe, expect, it } from 'vitest';

import { CartFixtures } from '../fixtures/CartFixtures.js';
import { requireCartItem } from './requireCartItem.js';

describe(requireCartItem, () => {
  describe('having a product variant of the cart', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = requireCartItem(
          CartFixtures.any,
          CartFixtures.anyItem.productVariantId,
        );
      });

      it('should return its item', () => {
        expect(result).toStrictEqual(CartFixtures.anyItem);
      });
    });
  });

  describe('having another product variant', () => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          requireCartItem(CartFixtures.any, 'another');
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw an error', () => {
        expect(thrown).toStrictEqual(
          new Error(
            `The cart ${CartFixtures.any.id} has no item with the product variant another`,
          ),
        );
      });
    });
  });
});

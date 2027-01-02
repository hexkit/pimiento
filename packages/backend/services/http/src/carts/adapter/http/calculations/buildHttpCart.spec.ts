import { beforeAll, describe, expect, it } from 'vitest';

import { StoreFixtures } from '../../../../stores/adapter/http/fixtures/StoreFixtures.js';
import { CartFixtures } from '../fixtures/CartFixtures.js';
import { buildHttpCart } from './buildHttpCart.js';

describe(buildHttpCart, () => {
  describe('having an open cart', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpCart(CartFixtures.any, StoreFixtures.any.name);
      });

      it('should return the cart without a stock code', () => {
        expect(result).toStrictEqual(CartFixtures.anyHttpCart);
      });
    });
  });

  describe('having no name of the store', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpCart(CartFixtures.any, null);
      });

      it('should return the identifier of the store without a name', () => {
        expect(result).toStrictEqual({
          ...CartFixtures.anyHttpCart,
          store: { id: StoreFixtures.any.id, name: null },
        });
      });
    });
  });

  describe('having a completed cart', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpCart(
          CartFixtures.withCompletedAt,
          StoreFixtures.any.name,
        );
      });

      it('should return its completion date and its billing address', () => {
        expect(result).toStrictEqual({
          ...CartFixtures.anyHttpCart,
          billingAddress: CartFixtures.anyHttpAddressWithRequiredFieldsOnly,
          completedAt: '2026-12-30T11:00:00.000Z',
        });
      });
    });
  });

  describe('having issues and unknown amounts', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpCart(CartFixtures.withIssues, StoreFixtures.any.name);
      });

      it('should return the issues, and null for what is unknown', () => {
        expect(result).toStrictEqual(CartFixtures.httpCartWithIssues);
      });
    });
  });

  describe('having no cart', () => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          buildHttpCart(undefined, StoreFixtures.any.name);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw an error', () => {
        expect(thrown).toStrictEqual(
          new Error(
            'The cart service answered without a cart, or without its creation date',
          ),
        );
      });
    });
  });

  describe('having no creation date', () => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          buildHttpCart(
            { ...CartFixtures.any, createdAt: undefined },
            StoreFixtures.any.name,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw an error', () => {
        expect(thrown).toStrictEqual(
          new Error(
            'The cart service answered without a cart, or without its creation date',
          ),
        );
      });
    });
  });
});

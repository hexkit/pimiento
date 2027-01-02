import { describe, expect, it } from 'vitest';

import {
  cartErrorDomain,
  CartErrorReason,
  CartServiceClient,
  CartServiceService,
  CartShippingOptionServiceClient,
  CartShippingOptionServiceService,
} from './index.js';

describe(CartServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the CartService definition', () => {
        expect(CartServiceClient.service).toBe(CartServiceService);
      });

      it.each<[keyof typeof CartServiceService, string]>([
        ['addItems', '/cart.cart.v1.CartService/AddItems'],
        ['addShippingMethod', '/cart.cart.v1.CartService/AddShippingMethod'],
        ['complete', '/cart.cart.v1.CartService/Complete'],
        ['create', '/cart.cart.v1.CartService/Create'],
        ['deleteItem', '/cart.cart.v1.CartService/DeleteItem'],
        [
          'deleteShippingMethod',
          '/cart.cart.v1.CartService/DeleteShippingMethod',
        ],
        ['findMany', '/cart.cart.v1.CartService/FindMany'],
        ['findOne', '/cart.cart.v1.CartService/FindOne'],
        ['update', '/cart.cart.v1.CartService/Update'],
        ['updateItem', '/cart.cart.v1.CartService/UpdateItem'],
      ])(
        'should expose %s',
        (method: keyof typeof CartServiceService, path: string) => {
          expect(CartServiceClient.service[method].path).toBe(path);
        },
      );
    });
  });
});

describe(CartShippingOptionServiceClient, () => {
  describe('.service', () => {
    describe('when read', () => {
      it('should be the CartShippingOptionService definition', () => {
        expect(CartShippingOptionServiceClient.service).toBe(
          CartShippingOptionServiceService,
        );
      });

      it.each<[keyof typeof CartShippingOptionServiceService, string]>([
        ['findMany', '/cart.cart.v1.CartShippingOptionService/FindMany'],
        ['findOne', '/cart.cart.v1.CartShippingOptionService/FindOne'],
      ])(
        'should expose %s',
        (
          method: keyof typeof CartShippingOptionServiceService,
          path: string,
        ) => {
          expect(CartShippingOptionServiceClient.service[method].path).toBe(
            path,
          );
        },
      );
    });
  });
});

describe('the cart error domain', () => {
  describe('when read', () => {
    it('should be the cart protobuf package', () => {
      expect(cartErrorDomain).toBe('cart.cart.v1');
    });
  });
});

describe('the cart error reasons', () => {
  describe('when read', () => {
    it.each<[CartErrorReason, string]>([
      [CartErrorReason.CART_ALREADY_COMPLETED, 'CART_ALREADY_COMPLETED'],
      [CartErrorReason.CART_ALREADY_OPEN, 'CART_ALREADY_OPEN'],
      [CartErrorReason.CART_AMOUNT_CHANGED, 'CART_AMOUNT_CHANGED'],
      [CartErrorReason.CART_CHANGED, 'CART_CHANGED'],
      [CartErrorReason.CART_COUNTRY_CHANGED, 'CART_COUNTRY_CHANGED'],
      [CartErrorReason.CART_COUNTRY_MISMATCH, 'CART_COUNTRY_MISMATCH'],
      [CartErrorReason.CART_DATABASE_UNAVAILABLE, 'CART_DATABASE_UNAVAILABLE'],
      [CartErrorReason.CART_ITEM_NOT_FOUND, 'CART_ITEM_NOT_FOUND'],
      [CartErrorReason.CART_LIMIT_REACHED, 'CART_LIMIT_REACHED'],
      [CartErrorReason.CART_NOT_COMPLETABLE, 'CART_NOT_COMPLETABLE'],
      [CartErrorReason.CART_NOT_FOUND, 'CART_NOT_FOUND'],
      [
        CartErrorReason.CART_SHIPPING_METHOD_NOT_FOUND,
        'CART_SHIPPING_METHOD_NOT_FOUND',
      ],
      [CartErrorReason.COUNTRY_NOT_SERVED, 'COUNTRY_NOT_SERVED'],
      [
        CartErrorReason.FULFILLMENT_SERVICE_UNAVAILABLE,
        'FULFILLMENT_SERVICE_UNAVAILABLE',
      ],
      [CartErrorReason.INVALID_CART, 'INVALID_CART'],
      [CartErrorReason.INVALID_CART_QUERY, 'INVALID_CART_QUERY'],
      [CartErrorReason.PRICE_SERVICE_UNAVAILABLE, 'PRICE_SERVICE_UNAVAILABLE'],
      [
        CartErrorReason.PRODUCT_SERVICE_UNAVAILABLE,
        'PRODUCT_SERVICE_UNAVAILABLE',
      ],
      [CartErrorReason.PRODUCT_VARIANT_NOT_FOUND, 'PRODUCT_VARIANT_NOT_FOUND'],
      [
        CartErrorReason.PRODUCT_VARIANT_NOT_PRICED,
        'PRODUCT_VARIANT_NOT_PRICED',
      ],
      [
        CartErrorReason.PRODUCT_VARIANT_NOT_SHIPPABLE,
        'PRODUCT_VARIANT_NOT_SHIPPABLE',
      ],
      [
        CartErrorReason.SHIPPING_OPTION_NOT_AVAILABLE,
        'SHIPPING_OPTION_NOT_AVAILABLE',
      ],
      [CartErrorReason.SHIPPING_OPTION_NOT_FOUND, 'SHIPPING_OPTION_NOT_FOUND'],
      [
        CartErrorReason.STORE_DIRECTORY_UNAVAILABLE,
        'STORE_DIRECTORY_UNAVAILABLE',
      ],
      [CartErrorReason.STORE_NOT_FOUND, 'STORE_NOT_FOUND'],
      [
        CartErrorReason.USER_DIRECTORY_UNAVAILABLE,
        'USER_DIRECTORY_UNAVAILABLE',
      ],
      [CartErrorReason.USER_NOT_FOUND, 'USER_NOT_FOUND'],
    ])(
      'should name %s by its proto value name',
      (reason: CartErrorReason, name: string) => {
        expect(reason).toBe(name);
      },
    );
  });
});

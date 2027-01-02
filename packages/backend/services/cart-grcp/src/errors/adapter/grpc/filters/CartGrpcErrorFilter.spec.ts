import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import {
  GrpcError,
  GrpcStatusCode,
  InternalGrpcError,
} from '@inversifyjs/grpc-core';
import { type Logger } from '@inversifyjs/logger';
import {
  CartAlreadyCompletedError,
  CartAlreadyOpenError,
  CartAmountChangedError,
  CartChangedError,
  CartCountryChangedError,
  CartCountryMismatchError,
  CartFindQueryInvalidError,
  CartInvalidError,
  CartItemNotFoundError,
  CartLimitReachedError,
  CartNotCompletableError,
  CartNotFoundError,
  CartPersistenceUnavailableError,
  CartShippingMethodNotFoundError,
  CountryNotServedError,
  FulfillmentServiceUnavailableError,
  PriceServiceUnavailableError,
  ProductServiceUnavailableError,
  ProductVariantNotFoundError,
  ProductVariantNotPricedError,
  ProductVariantNotShippableError,
  ShippingOptionNotAvailableError,
  ShippingOptionNotFoundError,
  StoreDirectoryUnavailableError,
  StoreEntityRefPersistenceUnavailableError,
  StoreNotFoundError,
  TaxServiceUnavailableError,
  UserDirectoryUnavailableError,
  UserEntityRefPersistenceUnavailableError,
  UserNotFoundError,
} from '@pimiento/backend-cart-application';
import { CartErrorReason } from '@pimiento/backend-cart-grpc';
import { buildGrpcErrorMetadata } from '@pimiento/backend-grpc';

import { CartGrpcErrorFilter } from './CartGrpcErrorFilter.js';

describe(CartGrpcErrorFilter, () => {
  let loggerMock: Mocked<Pick<Logger, 'error'>>;
  let cartGrpcErrorFilter: CartGrpcErrorFilter;

  beforeAll(() => {
    loggerMock = {
      error: vitest.fn(),
    };

    cartGrpcErrorFilter = new CartGrpcErrorFilter(
      loggerMock as unknown as Logger,
    );
  });

  describe('.catch', () => {
    describe.each<
      [
        string,
        Error,
        Exclude<GrpcStatusCode, GrpcStatusCode.OK>,
        string,
        CartErrorReason,
      ]
    >([
      [
        'a CartInvalidError',
        new CartInvalidError(new Error('cause fixture')),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid cart',
        CartErrorReason.INVALID_CART,
      ],
      [
        'a CartFindQueryInvalidError',
        new CartFindQueryInvalidError(new Error('cause fixture')),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid cart query',
        CartErrorReason.INVALID_CART_QUERY,
      ],
      [
        'a CartNotFoundError',
        new CartNotFoundError(new Error('cause fixture')),
        GrpcStatusCode.NOT_FOUND,
        'cart not found',
        CartErrorReason.CART_NOT_FOUND,
      ],
      [
        'a CartItemNotFoundError',
        new CartItemNotFoundError(new Error('cause fixture')),
        GrpcStatusCode.NOT_FOUND,
        'cart item not found',
        CartErrorReason.CART_ITEM_NOT_FOUND,
      ],
      [
        'a CartShippingMethodNotFoundError',
        new CartShippingMethodNotFoundError(new Error('cause fixture')),
        GrpcStatusCode.NOT_FOUND,
        'cart shipping method not found',
        CartErrorReason.CART_SHIPPING_METHOD_NOT_FOUND,
      ],
      [
        'a StoreNotFoundError',
        new StoreNotFoundError(new Error('cause fixture')),
        GrpcStatusCode.NOT_FOUND,
        'store not found',
        CartErrorReason.STORE_NOT_FOUND,
      ],
      [
        'a UserNotFoundError',
        new UserNotFoundError(new Error('cause fixture')),
        GrpcStatusCode.NOT_FOUND,
        'user not found',
        CartErrorReason.USER_NOT_FOUND,
      ],
      [
        'a ProductVariantNotFoundError',
        new ProductVariantNotFoundError(new Error('cause fixture')),
        GrpcStatusCode.NOT_FOUND,
        'product variant not found',
        CartErrorReason.PRODUCT_VARIANT_NOT_FOUND,
      ],
      [
        'a ShippingOptionNotFoundError',
        new ShippingOptionNotFoundError(new Error('cause fixture')),
        GrpcStatusCode.NOT_FOUND,
        'shipping option not found',
        CartErrorReason.SHIPPING_OPTION_NOT_FOUND,
      ],
      [
        'a CartAlreadyOpenError',
        new CartAlreadyOpenError(new Error('cause fixture')),
        GrpcStatusCode.ALREADY_EXISTS,
        'cart already open',
        CartErrorReason.CART_ALREADY_OPEN,
      ],
      [
        'a CartAlreadyCompletedError',
        new CartAlreadyCompletedError(new Error('cause fixture')),
        GrpcStatusCode.FAILED_PRECONDITION,
        'cart already completed',
        CartErrorReason.CART_ALREADY_COMPLETED,
      ],
      [
        'a CartChangedError',
        new CartChangedError(new Error('cause fixture')),
        GrpcStatusCode.ABORTED,
        'cart changed',
        CartErrorReason.CART_CHANGED,
      ],
      [
        'a CartCountryChangedError',
        new CartCountryChangedError(new Error('cause fixture')),
        GrpcStatusCode.FAILED_PRECONDITION,
        'cart country changed',
        CartErrorReason.CART_COUNTRY_CHANGED,
      ],
      [
        'a CartCountryMismatchError',
        new CartCountryMismatchError(new Error('cause fixture')),
        GrpcStatusCode.FAILED_PRECONDITION,
        'cart country mismatch',
        CartErrorReason.CART_COUNTRY_MISMATCH,
      ],
      [
        'a CartLimitReachedError',
        new CartLimitReachedError(new Error('cause fixture')),
        GrpcStatusCode.FAILED_PRECONDITION,
        'cart limit reached',
        CartErrorReason.CART_LIMIT_REACHED,
      ],
      [
        'a CountryNotServedError',
        new CountryNotServedError(new Error('cause fixture')),
        GrpcStatusCode.FAILED_PRECONDITION,
        'country not served',
        CartErrorReason.COUNTRY_NOT_SERVED,
      ],
      [
        'a ProductVariantNotPricedError',
        new ProductVariantNotPricedError(new Error('cause fixture')),
        GrpcStatusCode.FAILED_PRECONDITION,
        'product variant not priced',
        CartErrorReason.PRODUCT_VARIANT_NOT_PRICED,
      ],
      [
        'a ProductVariantNotShippableError',
        new ProductVariantNotShippableError(new Error('cause fixture')),
        GrpcStatusCode.FAILED_PRECONDITION,
        'product variant not shippable',
        CartErrorReason.PRODUCT_VARIANT_NOT_SHIPPABLE,
      ],
      [
        'a ShippingOptionNotAvailableError',
        new ShippingOptionNotAvailableError(new Error('cause fixture')),
        GrpcStatusCode.FAILED_PRECONDITION,
        'shipping option not available',
        CartErrorReason.SHIPPING_OPTION_NOT_AVAILABLE,
      ],
      [
        'a CartNotCompletableError',
        new CartNotCompletableError(new Error('cause fixture')),
        GrpcStatusCode.FAILED_PRECONDITION,
        'cart not completable',
        CartErrorReason.CART_NOT_COMPLETABLE,
      ],
      [
        'a CartAmountChangedError',
        new CartAmountChangedError(new Error('cause fixture')),
        GrpcStatusCode.FAILED_PRECONDITION,
        'cart amount changed',
        CartErrorReason.CART_AMOUNT_CHANGED,
      ],
      [
        'a StoreDirectoryUnavailableError',
        new StoreDirectoryUnavailableError(new Error('cause fixture')),
        GrpcStatusCode.UNAVAILABLE,
        'store directory unavailable',
        CartErrorReason.STORE_DIRECTORY_UNAVAILABLE,
      ],
      [
        'a UserDirectoryUnavailableError',
        new UserDirectoryUnavailableError(new Error('cause fixture')),
        GrpcStatusCode.UNAVAILABLE,
        'user directory unavailable',
        CartErrorReason.USER_DIRECTORY_UNAVAILABLE,
      ],
      [
        'a ProductServiceUnavailableError',
        new ProductServiceUnavailableError(new Error('cause fixture')),
        GrpcStatusCode.UNAVAILABLE,
        'product service unavailable',
        CartErrorReason.PRODUCT_SERVICE_UNAVAILABLE,
      ],
      [
        'a PriceServiceUnavailableError',
        new PriceServiceUnavailableError(new Error('cause fixture')),
        GrpcStatusCode.UNAVAILABLE,
        'price service unavailable',
        CartErrorReason.PRICE_SERVICE_UNAVAILABLE,
      ],
      [
        'a FulfillmentServiceUnavailableError',
        new FulfillmentServiceUnavailableError(new Error('cause fixture')),
        GrpcStatusCode.UNAVAILABLE,
        'fulfillment service unavailable',
        CartErrorReason.FULFILLMENT_SERVICE_UNAVAILABLE,
      ],
      [
        'a TaxServiceUnavailableError',
        new TaxServiceUnavailableError(new Error('cause fixture')),
        GrpcStatusCode.UNAVAILABLE,
        'tax service unavailable',
        CartErrorReason.TAX_SERVICE_UNAVAILABLE,
      ],
      [
        'a CartPersistenceUnavailableError',
        new CartPersistenceUnavailableError(new Error('cause fixture')),
        GrpcStatusCode.UNAVAILABLE,
        'cart database unavailable',
        CartErrorReason.CART_DATABASE_UNAVAILABLE,
      ],
      [
        'a StoreEntityRefPersistenceUnavailableError',
        new StoreEntityRefPersistenceUnavailableError(
          new Error('cause fixture'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'cart database unavailable',
        CartErrorReason.CART_DATABASE_UNAVAILABLE,
      ],
      [
        'a UserEntityRefPersistenceUnavailableError',
        new UserEntityRefPersistenceUnavailableError(
          new Error('cause fixture'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'cart database unavailable',
        CartErrorReason.CART_DATABASE_UNAVAILABLE,
      ],
    ])(
      'having %s',
      (
        _: string,
        errorFixture: Error,
        expectedCode: Exclude<GrpcStatusCode, GrpcStatusCode.OK>,
        expectedDetails: string,
        expectedReason: CartErrorReason,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            try {
              cartGrpcErrorFilter.catch(errorFixture);
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not log', () => {
            expect(loggerMock.error).not.toHaveBeenCalled();
          });

          it('should throw a gRPC error with the cart error reason', () => {
            expect(result).toBeInstanceOf(GrpcError);
            expect(result).toMatchObject({
              code: expectedCode,
              details: expectedDetails,
              metadata: buildGrpcErrorMetadata(expectedCode, expectedDetails, {
                domain: 'cart.cart.v1',
                reason: expectedReason,
              }),
            });
          });
        });
      },
    );

    describe.each<[string, unknown, string]>([
      [
        'an unexpected Error',
        Object.assign(new Error('boom'), { stack: 'Error: boom\n    at x' }),
        'Unexpected failure: Error: boom\n    at x',
      ],
      ['a thrown string', 'boom', 'Unexpected failure: boom'],
    ])(
      'having %s',
      (_: string, errorFixture: unknown, expectedLogMessage: string) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            try {
              cartGrpcErrorFilter.catch(errorFixture);
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should log the cause', () => {
            expect(loggerMock.error).toHaveBeenCalledExactlyOnceWith(
              expectedLogMessage,
            );
          });

          it('should throw an internal gRPC error without the cause details', () => {
            expect(result).toBeInstanceOf(InternalGrpcError);
            expect(result).toMatchObject({
              details: 'internal error',
              metadata: undefined,
            });
          });
        });
      },
    );
  });
});

import 'reflect-metadata';

import {
  CatchError,
  type ErrorFilter,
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
import { cartErrorDomain, CartErrorReason } from '@pimiento/backend-cart-grpc';
import { buildGrpcErrorMetadata } from '@pimiento/backend-grpc';
import { inject } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';

interface ReasonedFailure {
  code: Exclude<GrpcStatusCode, GrpcStatusCode.OK>;
  details: string;
  errorType: { is(value: unknown): boolean };
  reason: CartErrorReason;
}

const REASONED_FAILURES: readonly ReasonedFailure[] = [
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid cart',
    errorType: CartInvalidError,
    reason: CartErrorReason.INVALID_CART,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid cart query',
    errorType: CartFindQueryInvalidError,
    reason: CartErrorReason.INVALID_CART_QUERY,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'cart not found',
    errorType: CartNotFoundError,
    reason: CartErrorReason.CART_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'cart item not found',
    errorType: CartItemNotFoundError,
    reason: CartErrorReason.CART_ITEM_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'cart shipping method not found',
    errorType: CartShippingMethodNotFoundError,
    reason: CartErrorReason.CART_SHIPPING_METHOD_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'store not found',
    errorType: StoreNotFoundError,
    reason: CartErrorReason.STORE_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'user not found',
    errorType: UserNotFoundError,
    reason: CartErrorReason.USER_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'product variant not found',
    errorType: ProductVariantNotFoundError,
    reason: CartErrorReason.PRODUCT_VARIANT_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'shipping option not found',
    errorType: ShippingOptionNotFoundError,
    reason: CartErrorReason.SHIPPING_OPTION_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.ALREADY_EXISTS,
    details: 'cart already open',
    errorType: CartAlreadyOpenError,
    reason: CartErrorReason.CART_ALREADY_OPEN,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'cart already completed',
    errorType: CartAlreadyCompletedError,
    reason: CartErrorReason.CART_ALREADY_COMPLETED,
  },
  {
    code: GrpcStatusCode.ABORTED,
    details: 'cart changed',
    errorType: CartChangedError,
    reason: CartErrorReason.CART_CHANGED,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'cart country changed',
    errorType: CartCountryChangedError,
    reason: CartErrorReason.CART_COUNTRY_CHANGED,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'cart country mismatch',
    errorType: CartCountryMismatchError,
    reason: CartErrorReason.CART_COUNTRY_MISMATCH,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'cart limit reached',
    errorType: CartLimitReachedError,
    reason: CartErrorReason.CART_LIMIT_REACHED,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'country not served',
    errorType: CountryNotServedError,
    reason: CartErrorReason.COUNTRY_NOT_SERVED,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'product variant not priced',
    errorType: ProductVariantNotPricedError,
    reason: CartErrorReason.PRODUCT_VARIANT_NOT_PRICED,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'product variant not shippable',
    errorType: ProductVariantNotShippableError,
    reason: CartErrorReason.PRODUCT_VARIANT_NOT_SHIPPABLE,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'shipping option not available',
    errorType: ShippingOptionNotAvailableError,
    reason: CartErrorReason.SHIPPING_OPTION_NOT_AVAILABLE,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'cart not completable',
    errorType: CartNotCompletableError,
    reason: CartErrorReason.CART_NOT_COMPLETABLE,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'cart amount changed',
    errorType: CartAmountChangedError,
    reason: CartErrorReason.CART_AMOUNT_CHANGED,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'store directory unavailable',
    errorType: StoreDirectoryUnavailableError,
    reason: CartErrorReason.STORE_DIRECTORY_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'user directory unavailable',
    errorType: UserDirectoryUnavailableError,
    reason: CartErrorReason.USER_DIRECTORY_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'product service unavailable',
    errorType: ProductServiceUnavailableError,
    reason: CartErrorReason.PRODUCT_SERVICE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'price service unavailable',
    errorType: PriceServiceUnavailableError,
    reason: CartErrorReason.PRICE_SERVICE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'fulfillment service unavailable',
    errorType: FulfillmentServiceUnavailableError,
    reason: CartErrorReason.FULFILLMENT_SERVICE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'tax service unavailable',
    errorType: TaxServiceUnavailableError,
    reason: CartErrorReason.TAX_SERVICE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'cart database unavailable',
    errorType: CartPersistenceUnavailableError,
    reason: CartErrorReason.CART_DATABASE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'cart database unavailable',
    errorType: StoreEntityRefPersistenceUnavailableError,
    reason: CartErrorReason.CART_DATABASE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'cart database unavailable',
    errorType: UserEntityRefPersistenceUnavailableError,
    reason: CartErrorReason.CART_DATABASE_UNAVAILABLE,
  },
];

@CatchError()
export class CartGrpcErrorFilter implements ErrorFilter {
  readonly #logger: Logger;

  constructor(
    @inject(loggerServiceIdentifier)
    logger: Logger,
  ) {
    this.#logger = logger;
  }

  public catch(error: unknown): never {
    throw this.#toGrpcError(error);
  }

  #describe(error: unknown): string {
    return error instanceof Error
      ? (error.stack ?? error.message)
      : String(error);
  }

  #toGrpcError(error: unknown): GrpcError {
    const failure: ReasonedFailure | undefined = REASONED_FAILURES.find(
      (reasonedFailure: ReasonedFailure): boolean =>
        reasonedFailure.errorType.is(error),
    );

    if (failure !== undefined) {
      return new GrpcError(
        failure.code,
        failure.details,
        undefined,
        buildGrpcErrorMetadata(failure.code, failure.details, {
          domain: cartErrorDomain,
          reason: failure.reason,
        }),
      );
    }

    this.#logger.error(`Unexpected failure: ${this.#describe(error)}`);

    return new InternalGrpcError('internal error');
  }
}

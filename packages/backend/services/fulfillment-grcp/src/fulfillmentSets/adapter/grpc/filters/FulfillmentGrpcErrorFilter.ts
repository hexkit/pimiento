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
  CurrencyNotFoundError,
  FulfillmentFindQueryInvalidError,
  FulfillmentSetNotFoundError,
  FulfillmentSetPersistenceUnavailableError,
  GeoZoneNotFoundError,
  InvalidGeoZoneCodeError,
  InvalidStockLocationError,
  PriceInvalidError,
  PriceServiceUnavailableError,
  ServiceZoneNotFoundError,
  ServiceZonePersistenceUnavailableError,
  ShippingOptionNotFoundError,
  ShippingOptionPersistenceUnavailableError,
  ShippingProfileNotFoundError,
  ShippingProfilePersistenceUnavailableError,
  StockLocationInUseError,
  StockLocationNotFoundError,
  StockLocationPersistenceUnavailableError,
  StoreDirectoryUnavailableError,
  StoreEntityRefPersistenceUnavailableError,
  StoreNotFoundError,
  TooManyGeoZonesError,
} from '@pimiento/backend-fulfillment-application';
import {
  fulfillmentErrorDomain,
  FulfillmentErrorReason,
} from '@pimiento/backend-fulfillment-grpc';
import { buildGrpcErrorMetadata } from '@pimiento/backend-grpc';
import { inject } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';

interface ReasonedFailure {
  code: Exclude<GrpcStatusCode, GrpcStatusCode.OK>;
  details: string;
  errorType: { is(value: unknown): boolean };
  reason: FulfillmentErrorReason;
}

const REASONED_FAILURES: readonly ReasonedFailure[] = [
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'store not found',
    errorType: StoreNotFoundError,
    reason: FulfillmentErrorReason.STORE_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'fulfillment set not found',
    errorType: FulfillmentSetNotFoundError,
    reason: FulfillmentErrorReason.FULFILLMENT_SET_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'service zone not found',
    errorType: ServiceZoneNotFoundError,
    reason: FulfillmentErrorReason.SERVICE_ZONE_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'geo zone not found',
    errorType: GeoZoneNotFoundError,
    reason: FulfillmentErrorReason.GEO_ZONE_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'shipping profile not found',
    errorType: ShippingProfileNotFoundError,
    reason: FulfillmentErrorReason.SHIPPING_PROFILE_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'shipping option not found',
    errorType: ShippingOptionNotFoundError,
    reason: FulfillmentErrorReason.SHIPPING_OPTION_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'currency not found',
    errorType: CurrencyNotFoundError,
    reason: FulfillmentErrorReason.CURRENCY_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'stock location not found',
    errorType: StockLocationNotFoundError,
    reason: FulfillmentErrorReason.STOCK_LOCATION_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'stock location in use',
    errorType: StockLocationInUseError,
    reason: FulfillmentErrorReason.STOCK_LOCATION_IN_USE,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid stock location',
    errorType: InvalidStockLocationError,
    reason: FulfillmentErrorReason.INVALID_STOCK_LOCATION,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'fulfillment database unavailable',
    errorType: StockLocationPersistenceUnavailableError,
    reason: FulfillmentErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid price',
    errorType: PriceInvalidError,
    reason: FulfillmentErrorReason.INVALID_PRICE,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid fulfillment search query',
    errorType: FulfillmentFindQueryInvalidError,
    reason: FulfillmentErrorReason.INVALID_FULFILLMENT_QUERY,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid geo zone code',
    errorType: InvalidGeoZoneCodeError,
    reason: FulfillmentErrorReason.INVALID_GEO_ZONE_CODE,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'too many geo zones',
    errorType: TooManyGeoZonesError,
    reason: FulfillmentErrorReason.TOO_MANY_GEO_ZONES,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'price service unavailable',
    errorType: PriceServiceUnavailableError,
    reason: FulfillmentErrorReason.PRICE_SERVICE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'fulfillment database unavailable',
    errorType: ShippingOptionPersistenceUnavailableError,
    reason: FulfillmentErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'store directory unavailable',
    errorType: StoreDirectoryUnavailableError,
    reason: FulfillmentErrorReason.STORE_DIRECTORY_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'fulfillment database unavailable',
    errorType: FulfillmentSetPersistenceUnavailableError,
    reason: FulfillmentErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'fulfillment database unavailable',
    errorType: ServiceZonePersistenceUnavailableError,
    reason: FulfillmentErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'fulfillment database unavailable',
    errorType: ShippingProfilePersistenceUnavailableError,
    reason: FulfillmentErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'fulfillment database unavailable',
    errorType: StoreEntityRefPersistenceUnavailableError,
    reason: FulfillmentErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE,
  },
];

@CatchError()
export class FulfillmentGrpcErrorFilter implements ErrorFilter {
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
          domain: fulfillmentErrorDomain,
          reason: failure.reason,
        }),
      );
    }

    this.#logger.error(`Unexpected failure: ${this.#describe(error)}`);

    return new InternalGrpcError('internal error');
  }
}

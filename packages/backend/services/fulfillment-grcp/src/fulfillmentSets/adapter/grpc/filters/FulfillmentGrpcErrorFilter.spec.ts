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
import { FulfillmentErrorReason } from '@pimiento/backend-fulfillment-grpc';
import { buildGrpcErrorMetadata } from '@pimiento/backend-grpc';

import { FulfillmentGrpcErrorFilter } from './FulfillmentGrpcErrorFilter.js';

describe(FulfillmentGrpcErrorFilter, () => {
  let loggerMock: Mocked<Pick<Logger, 'error'>>;
  let fulfillmentGrpcErrorFilter: FulfillmentGrpcErrorFilter;

  beforeAll(() => {
    loggerMock = {
      error: vitest.fn(),
    };

    fulfillmentGrpcErrorFilter = new FulfillmentGrpcErrorFilter(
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
        FulfillmentErrorReason,
      ]
    >([
      [
        'a StoreNotFoundError',
        new StoreNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'store not found',
        FulfillmentErrorReason.STORE_NOT_FOUND,
      ],
      [
        'a FulfillmentSetNotFoundError',
        new FulfillmentSetNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'fulfillment set not found',
        FulfillmentErrorReason.FULFILLMENT_SET_NOT_FOUND,
      ],
      [
        'a ServiceZoneNotFoundError',
        new ServiceZoneNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'service zone not found',
        FulfillmentErrorReason.SERVICE_ZONE_NOT_FOUND,
      ],
      [
        'a GeoZoneNotFoundError',
        new GeoZoneNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'geo zone not found',
        FulfillmentErrorReason.GEO_ZONE_NOT_FOUND,
      ],
      [
        'a ShippingProfileNotFoundError',
        new ShippingProfileNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'shipping profile not found',
        FulfillmentErrorReason.SHIPPING_PROFILE_NOT_FOUND,
      ],
      [
        'a FulfillmentFindQueryInvalidError',
        new FulfillmentFindQueryInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid fulfillment search query',
        FulfillmentErrorReason.INVALID_FULFILLMENT_QUERY,
      ],
      [
        'an InvalidGeoZoneCodeError',
        new InvalidGeoZoneCodeError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid geo zone code',
        FulfillmentErrorReason.INVALID_GEO_ZONE_CODE,
      ],
      [
        'a TooManyGeoZonesError',
        new TooManyGeoZonesError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'too many geo zones',
        FulfillmentErrorReason.TOO_MANY_GEO_ZONES,
      ],
      [
        'a ShippingOptionNotFoundError',
        new ShippingOptionNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'shipping option not found',
        FulfillmentErrorReason.SHIPPING_OPTION_NOT_FOUND,
      ],
      [
        'a CurrencyNotFoundError',
        new CurrencyNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'currency not found',
        FulfillmentErrorReason.CURRENCY_NOT_FOUND,
      ],
      [
        'a StockLocationNotFoundError',
        new StockLocationNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'stock location not found',
        FulfillmentErrorReason.STOCK_LOCATION_NOT_FOUND,
      ],
      [
        'a StockLocationInUseError',
        new StockLocationInUseError(),
        GrpcStatusCode.FAILED_PRECONDITION,
        'stock location in use',
        FulfillmentErrorReason.STOCK_LOCATION_IN_USE,
      ],
      [
        'an InvalidStockLocationError',
        new InvalidStockLocationError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid stock location',
        FulfillmentErrorReason.INVALID_STOCK_LOCATION,
      ],
      [
        'a StockLocationPersistenceUnavailableError',
        new StockLocationPersistenceUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'fulfillment database unavailable',
        FulfillmentErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE,
      ],
      [
        'a PriceInvalidError',
        new PriceInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid price',
        FulfillmentErrorReason.INVALID_PRICE,
      ],
      [
        'a PriceServiceUnavailableError',
        new PriceServiceUnavailableError(new Error('connection refused')),
        GrpcStatusCode.UNAVAILABLE,
        'price service unavailable',
        FulfillmentErrorReason.PRICE_SERVICE_UNAVAILABLE,
      ],
      [
        'a ShippingOptionPersistenceUnavailableError',
        new ShippingOptionPersistenceUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'fulfillment database unavailable',
        FulfillmentErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE,
      ],
      [
        'a StoreDirectoryUnavailableError',
        new StoreDirectoryUnavailableError(new Error('connection refused')),
        GrpcStatusCode.UNAVAILABLE,
        'store directory unavailable',
        FulfillmentErrorReason.STORE_DIRECTORY_UNAVAILABLE,
      ],
      [
        'a FulfillmentSetPersistenceUnavailableError',
        new FulfillmentSetPersistenceUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'fulfillment database unavailable',
        FulfillmentErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE,
      ],
      [
        'a ServiceZonePersistenceUnavailableError',
        new ServiceZonePersistenceUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'fulfillment database unavailable',
        FulfillmentErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE,
      ],
      [
        'a ShippingProfilePersistenceUnavailableError',
        new ShippingProfilePersistenceUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'fulfillment database unavailable',
        FulfillmentErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE,
      ],
      [
        'a StoreEntityRefPersistenceUnavailableError',
        new StoreEntityRefPersistenceUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'fulfillment database unavailable',
        FulfillmentErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE,
      ],
    ])(
      'having %s',
      (
        _: string,
        errorFixture: Error,
        expectedCode: Exclude<GrpcStatusCode, GrpcStatusCode.OK>,
        expectedDetails: string,
        expectedReason: FulfillmentErrorReason,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            try {
              fulfillmentGrpcErrorFilter.catch(errorFixture);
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

          it('should throw a gRPC error with the fulfillment error reason', () => {
            expect(result).toBeInstanceOf(GrpcError);
            expect(result).toMatchObject({
              code: expectedCode,
              details: expectedDetails,
              metadata: buildGrpcErrorMetadata(expectedCode, expectedDetails, {
                domain: 'fulfillment.fulfillment.v1',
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
              fulfillmentGrpcErrorFilter.catch(errorFixture);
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

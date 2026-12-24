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
import { buildGrpcErrorMetadata } from '@pimiento/backend-grpc';
import {
  CurrencyCodeAlreadyUsedError,
  CurrencyInUseError,
  CurrencyInvalidError,
  CurrencyNotFoundError,
  CurrencySymbolAlreadyUsedError,
  PriceInvalidError,
  PriceRegionCountryAlreadyUsedError,
  PriceRegionFindQueryInvalidError,
  PriceRegionInvalidError,
  PriceRegionNotFoundError,
  PriceRegionPersistenceUnavailableError,
  PriceSetNotFoundError,
  PriceSetPersistenceUnavailableError,
  StoreDirectoryUnavailableError,
  StoreEntityRefPersistenceUnavailableError,
  StoreNotFoundError,
} from '@pimiento/backend-price-application';
import { PriceErrorReason } from '@pimiento/backend-price-currency-grpc';

import { PriceGrpcErrorFilter } from './PriceGrpcErrorFilter.js';

describe(PriceGrpcErrorFilter, () => {
  let loggerMock: Mocked<Pick<Logger, 'error'>>;
  let priceGrpcErrorFilter: PriceGrpcErrorFilter;

  beforeAll(() => {
    loggerMock = {
      error: vitest.fn(),
    };

    priceGrpcErrorFilter = new PriceGrpcErrorFilter(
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
        PriceErrorReason,
      ]
    >([
      [
        'a CurrencyInvalidError',
        new CurrencyInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid currency',
        PriceErrorReason.INVALID_CURRENCY,
      ],
      [
        'a CurrencyCodeAlreadyUsedError',
        new CurrencyCodeAlreadyUsedError(new Error('cause fixture')),
        GrpcStatusCode.ALREADY_EXISTS,
        'currency code already used',
        PriceErrorReason.CURRENCY_CODE_ALREADY_USED,
      ],
      [
        'a CurrencySymbolAlreadyUsedError',
        new CurrencySymbolAlreadyUsedError(new Error('cause fixture')),
        GrpcStatusCode.ALREADY_EXISTS,
        'currency symbol already used',
        PriceErrorReason.CURRENCY_SYMBOL_ALREADY_USED,
      ],
      [
        'a CurrencyNotFoundError',
        new CurrencyNotFoundError(new Error('cause fixture')),
        GrpcStatusCode.NOT_FOUND,
        'currency not found',
        PriceErrorReason.CURRENCY_NOT_FOUND,
      ],
      [
        'a CurrencyInUseError',
        new CurrencyInUseError(new Error('cause fixture')),
        GrpcStatusCode.FAILED_PRECONDITION,
        'currency in use',
        PriceErrorReason.CURRENCY_IN_USE,
      ],
      [
        'a PriceInvalidError',
        new PriceInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid price',
        PriceErrorReason.INVALID_PRICE,
      ],
      [
        'a PriceSetNotFoundError',
        new PriceSetNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'price set not found',
        PriceErrorReason.PRICE_SET_NOT_FOUND,
      ],
      [
        'a PriceSetPersistenceUnavailableError',
        new PriceSetPersistenceUnavailableError(new Error('cause fixture')),
        GrpcStatusCode.UNAVAILABLE,
        'price database unavailable',
        PriceErrorReason.PRICE_DATABASE_UNAVAILABLE,
      ],
      [
        'a PriceRegionInvalidError',
        new PriceRegionInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid price region',
        PriceErrorReason.INVALID_PRICE_REGION,
      ],
      [
        'a PriceRegionFindQueryInvalidError',
        new PriceRegionFindQueryInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid price region query',
        PriceErrorReason.INVALID_PRICE_REGION_QUERY,
      ],
      [
        'a PriceRegionCountryAlreadyUsedError',
        new PriceRegionCountryAlreadyUsedError(new Error('cause fixture')),
        GrpcStatusCode.ALREADY_EXISTS,
        'price region country already used',
        PriceErrorReason.PRICE_REGION_COUNTRY_ALREADY_USED,
      ],
      [
        'a PriceRegionNotFoundError',
        new PriceRegionNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'price region not found',
        PriceErrorReason.PRICE_REGION_NOT_FOUND,
      ],
      [
        'a StoreNotFoundError',
        new StoreNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'store not found',
        PriceErrorReason.STORE_NOT_FOUND,
      ],
      [
        'a StoreDirectoryUnavailableError',
        new StoreDirectoryUnavailableError(),
        GrpcStatusCode.UNAVAILABLE,
        'store directory unavailable',
        PriceErrorReason.STORE_DIRECTORY_UNAVAILABLE,
      ],
      [
        'a PriceRegionPersistenceUnavailableError',
        new PriceRegionPersistenceUnavailableError(new Error('cause fixture')),
        GrpcStatusCode.UNAVAILABLE,
        'price database unavailable',
        PriceErrorReason.PRICE_DATABASE_UNAVAILABLE,
      ],
      [
        'a StoreEntityRefPersistenceUnavailableError',
        new StoreEntityRefPersistenceUnavailableError(),
        GrpcStatusCode.UNAVAILABLE,
        'price database unavailable',
        PriceErrorReason.PRICE_DATABASE_UNAVAILABLE,
      ],
    ])(
      'having %s',
      (
        _: string,
        errorFixture: Error,
        expectedCode: Exclude<GrpcStatusCode, GrpcStatusCode.OK>,
        expectedDetails: string,
        expectedReason: PriceErrorReason,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            try {
              priceGrpcErrorFilter.catch(errorFixture);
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

          it('should throw a gRPC error with the price error reason', () => {
            expect(result).toBeInstanceOf(GrpcError);
            expect(result).toMatchObject({
              code: expectedCode,
              details: expectedDetails,
              metadata: buildGrpcErrorMetadata(expectedCode, expectedDetails, {
                domain: 'price.currency.v1',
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
              priceGrpcErrorFilter.catch(errorFixture);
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

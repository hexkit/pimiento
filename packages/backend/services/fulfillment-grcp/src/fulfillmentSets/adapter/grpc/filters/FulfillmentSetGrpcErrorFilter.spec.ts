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
  FulfillmentSetPersistenceUnavailableError,
  StoreDirectoryUnavailableError,
  StoreEntityRefPersistenceUnavailableError,
  StoreNotFoundError,
} from '@pimiento/backend-fulfillment-application';
import { FulfillmentSetErrorReason } from '@pimiento/backend-fulfillment-fulfillment-set-grpc';
import { buildGrpcErrorMetadata } from '@pimiento/backend-grpc';

import { FulfillmentSetGrpcErrorFilter } from './FulfillmentSetGrpcErrorFilter.js';

describe(FulfillmentSetGrpcErrorFilter, () => {
  let loggerMock: Mocked<Pick<Logger, 'error'>>;
  let fulfillmentSetGrpcErrorFilter: FulfillmentSetGrpcErrorFilter;

  beforeAll(() => {
    loggerMock = {
      error: vitest.fn(),
    };

    fulfillmentSetGrpcErrorFilter = new FulfillmentSetGrpcErrorFilter(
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
        FulfillmentSetErrorReason,
      ]
    >([
      [
        'a StoreNotFoundError',
        new StoreNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'store not found',
        FulfillmentSetErrorReason.STORE_NOT_FOUND,
      ],
      [
        'a StoreDirectoryUnavailableError',
        new StoreDirectoryUnavailableError(new Error('connection refused')),
        GrpcStatusCode.UNAVAILABLE,
        'store directory unavailable',
        FulfillmentSetErrorReason.STORE_DIRECTORY_UNAVAILABLE,
      ],
      [
        'a FulfillmentSetPersistenceUnavailableError',
        new FulfillmentSetPersistenceUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'fulfillment database unavailable',
        FulfillmentSetErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE,
      ],
      [
        'a StoreEntityRefPersistenceUnavailableError',
        new StoreEntityRefPersistenceUnavailableError(
          new Error('connection refused'),
        ),
        GrpcStatusCode.UNAVAILABLE,
        'fulfillment database unavailable',
        FulfillmentSetErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE,
      ],
    ])(
      'having %s',
      (
        _: string,
        errorFixture: Error,
        expectedCode: Exclude<GrpcStatusCode, GrpcStatusCode.OK>,
        expectedDetails: string,
        expectedReason: FulfillmentSetErrorReason,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            try {
              fulfillmentSetGrpcErrorFilter.catch(errorFixture);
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

          it('should throw a gRPC error with the fulfillment set error reason', () => {
            expect(result).toBeInstanceOf(GrpcError);
            expect(result).toMatchObject({
              code: expectedCode,
              details: expectedDetails,
              metadata: buildGrpcErrorMetadata(expectedCode, expectedDetails, {
                domain: 'fulfillment.fulfillment_set.v1',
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
              fulfillmentSetGrpcErrorFilter.catch(errorFixture);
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

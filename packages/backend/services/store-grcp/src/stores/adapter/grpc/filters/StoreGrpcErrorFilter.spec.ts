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
  StoreInvalidError,
  StoreNameAlreadyUsedError,
  StoreNotFoundError,
  StorePersistenceUnavailableError,
  StoreSearchQueryInvalidError,
  UserDirectoryUnavailableError,
  UserNotFoundError,
} from '@pimiento/backend-store-application';
import { StoreErrorReason } from '@pimiento/backend-store-store-grpc';

import { StoreGrpcErrorFilter } from './StoreGrpcErrorFilter.js';

describe(StoreGrpcErrorFilter, () => {
  let loggerMock: Mocked<Pick<Logger, 'error'>>;
  let storeGrpcErrorFilter: StoreGrpcErrorFilter;

  beforeAll(() => {
    loggerMock = {
      error: vitest.fn(),
    };

    storeGrpcErrorFilter = new StoreGrpcErrorFilter(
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
        StoreErrorReason,
      ]
    >([
      [
        'a StoreInvalidError',
        new StoreInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid store',
        StoreErrorReason.INVALID_STORE,
      ],
      [
        'a StoreSearchQueryInvalidError',
        new StoreSearchQueryInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid store query',
        StoreErrorReason.INVALID_STORE_QUERY,
      ],
      [
        'a StoreNotFoundError',
        new StoreNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'store not found',
        StoreErrorReason.STORE_NOT_FOUND,
      ],
      [
        'a StoreNameAlreadyUsedError',
        new StoreNameAlreadyUsedError(),
        GrpcStatusCode.ALREADY_EXISTS,
        'store name already used',
        StoreErrorReason.STORE_NAME_ALREADY_USED,
      ],
      [
        'a StorePersistenceUnavailableError',
        new StorePersistenceUnavailableError(new Error('connection refused')),
        GrpcStatusCode.UNAVAILABLE,
        'store database unavailable',
        StoreErrorReason.STORE_DATABASE_UNAVAILABLE,
      ],
      [
        'a UserNotFoundError',
        new UserNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'user not found',
        StoreErrorReason.USER_NOT_FOUND,
      ],
      [
        'a UserDirectoryUnavailableError',
        new UserDirectoryUnavailableError(new Error('connection refused')),
        GrpcStatusCode.UNAVAILABLE,
        'user directory unavailable',
        StoreErrorReason.USER_DIRECTORY_UNAVAILABLE,
      ],
    ])(
      'having %s',
      (
        _: string,
        errorFixture: Error,
        expectedCode: Exclude<GrpcStatusCode, GrpcStatusCode.OK>,
        expectedDetails: string,
        expectedReason: StoreErrorReason,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            try {
              storeGrpcErrorFilter.catch(errorFixture);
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

          it('should throw a gRPC error with the store error reason', () => {
            expect(result).toBeInstanceOf(GrpcError);
            expect(result).toMatchObject({
              code: expectedCode,
              details: expectedDetails,
              metadata: buildGrpcErrorMetadata(expectedCode, expectedDetails, {
                domain: 'store.store.v1',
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
              storeGrpcErrorFilter.catch(errorFixture);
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

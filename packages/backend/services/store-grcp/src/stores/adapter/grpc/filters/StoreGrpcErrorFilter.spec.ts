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
  AlreadyExistsGrpcError,
  type GrpcError,
  InternalGrpcError,
  InvalidArgumentGrpcError,
  NotFoundGrpcError,
  UnavailableGrpcError,
} from '@inversifyjs/grpc-core';
import { type Logger } from '@inversifyjs/logger';
import {
  StoreInvalidError,
  StoreNameAlreadyUsedError,
  StoreNotFoundError,
  StorePersistenceUnavailableError,
} from '@pimiento/backend-store-application';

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
    describe.each<[string, Error, GrpcError]>([
      [
        'a StoreInvalidError',
        new StoreInvalidError(),
        new InvalidArgumentGrpcError('invalid store'),
      ],
      [
        'a StoreNotFoundError',
        new StoreNotFoundError(),
        new NotFoundGrpcError('store not found'),
      ],
      [
        'a StoreNameAlreadyUsedError',
        new StoreNameAlreadyUsedError(),
        new AlreadyExistsGrpcError('store name already used'),
      ],
      [
        'a StorePersistenceUnavailableError',
        new StorePersistenceUnavailableError(new Error('connection refused')),
        new UnavailableGrpcError('store database unavailable'),
      ],
    ])(
      'having %s',
      (_: string, errorFixture: Error, expectedGrpcError: GrpcError) => {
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

          it('should throw the matching gRPC error', () => {
            expect(result).toBeInstanceOf(expectedGrpcError.constructor);
            expect(result).toMatchObject({
              code: expectedGrpcError.code,
              details: expectedGrpcError.details,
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
            });
          });
        });
      },
    );
  });
});

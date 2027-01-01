import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type ServiceError, status } from '@grpc/grpc-js';
import {
  type FindManyStoreResponse,
  type StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';

import { StoreDirectoryUnavailableError } from '../../../application/models/StoreDirectoryUnavailableError.js';
import { StoreDirectoryGrpcAdapter } from './StoreDirectoryGrpcAdapter.js';

const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';
const OTHER_STORE_ID_FIXTURE: string = 'd7c3a1f4-58e2-4b6a-9c0d-1e2f3a4b5c6d';

type FindManyCallback = (
  error: ServiceError | null,
  response: FindManyStoreResponse | undefined,
) => void;

function buildServiceError(code: status): ServiceError {
  return Object.assign(new Error('call failed'), {
    code,
    details: 'call failed',
    metadata: undefined as never,
  });
}

describe(StoreDirectoryGrpcAdapter, () => {
  let findManyMock: ReturnType<typeof vitest.fn>;
  let storeDirectoryGrpcAdapter: StoreDirectoryGrpcAdapter;

  beforeAll(() => {
    findManyMock = vitest.fn();

    storeDirectoryGrpcAdapter = new StoreDirectoryGrpcAdapter({
      findMany: findManyMock,
    } as unknown as StoreServiceClient);
  });

  describe('.findExisting', () => {
    describe('having no ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await storeDirectoryGrpcAdapter.findExisting(
            [],
            new Date(Date.now() + 1500),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the service', () => {
          expect(findManyMock).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having two ids', () => {
      describe('when called, and the find answers one store', () => {
        let result: unknown;
        let startedAt: number;

        beforeAll(async () => {
          startedAt = Date.now();

          findManyMock.mockImplementationOnce(
            (
              _request: unknown,
              _metadata: unknown,
              _options: unknown,
              callback: FindManyCallback,
            ): object => {
              callback(null, {
                stores: [
                  {
                    id: STORE_ID_FIXTURE,
                    name: 'Acme Outlet North',
                  },
                ],
              });

              return {};
            },
          );

          result = await storeDirectoryGrpcAdapter.findExisting(
            [STORE_ID_FIXTURE, OTHER_STORE_ID_FIXTURE],
            new Date(Date.now() + 1500),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find by the ids in the time that is left', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith(
            { filters: { ids: [STORE_ID_FIXTURE, OTHER_STORE_ID_FIXTURE] } },
            expect.anything(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );

          const [, , options]: [unknown, unknown, { deadline: number }] =
            findManyMock.mock.calls[0] as [
              unknown,
              unknown,
              { deadline: number },
            ];

          expect(options.deadline - startedAt).toBeGreaterThanOrEqual(1500);
          expect(options.deadline - startedAt).toBeLessThan(2500);
        });

        it('should return the ids of the stores found', () => {
          expect(result).toStrictEqual([STORE_ID_FIXTURE]);
        });
      });

      describe.each<[string, status]>([
        ['UNAVAILABLE', status.UNAVAILABLE],
        ['DEADLINE_EXCEEDED', status.DEADLINE_EXCEEDED],
        ['INVALID_ARGUMENT', status.INVALID_ARGUMENT],
      ])(
        'when called, and the find fails with %s',
        (_: string, code: status) => {
          let errorFixture: ServiceError;
          let thrown: unknown;

          beforeAll(async () => {
            errorFixture = buildServiceError(code);

            findManyMock.mockImplementationOnce(
              (
                _request: unknown,
                _metadata: unknown,
                _options: unknown,
                callback: FindManyCallback,
              ): object => {
                callback(errorFixture, undefined);

                return {};
              },
            );

            try {
              await storeDirectoryGrpcAdapter.findExisting(
                [STORE_ID_FIXTURE],
                new Date(Date.now() + 1500),
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw a StoreDirectoryUnavailableError caused by the failure', () => {
            expect(StoreDirectoryUnavailableError.is(thrown)).toBe(true);
            expect((thrown as Error).cause).toBe(errorFixture);
          });
        },
      );
    });
  });
});

import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type ServiceError, status } from '@grpc/grpc-js';
import {
  type FindManyShippingProfileResponse,
  type ShippingProfileServiceClient,
} from '@pimiento/backend-fulfillment-grpc';

import { ShippingProfileDirectoryUnavailableError } from '../../../application/models/ShippingProfileDirectoryUnavailableError.js';
import { ShippingProfileDirectoryGrpcAdapter } from './ShippingProfileDirectoryGrpcAdapter.js';

const SHIPPING_PROFILE_ID_FIXTURE: string =
  '50000000-0000-4000-8000-000000000001';
const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';
const OTHER_SHIPPING_PROFILE_ID_FIXTURE: string =
  'd7c3a1f4-58e2-4b6a-9c0d-1e2f3a4b5c6d';

type FindManyCallback = (
  error: ServiceError | null,
  response: FindManyShippingProfileResponse | undefined,
) => void;

function buildServiceError(code: status): ServiceError {
  return Object.assign(new Error('call failed'), {
    code,
    details: 'call failed',
    metadata: undefined as never,
  });
}

describe(ShippingProfileDirectoryGrpcAdapter, () => {
  let findManyMock: ReturnType<typeof vitest.fn>;
  let shippingProfileDirectoryGrpcAdapter: ShippingProfileDirectoryGrpcAdapter;

  beforeAll(() => {
    findManyMock = vitest.fn();

    shippingProfileDirectoryGrpcAdapter =
      new ShippingProfileDirectoryGrpcAdapter({
        findMany: findManyMock,
      } as unknown as ShippingProfileServiceClient);
  });

  describe('.findExisting', () => {
    describe('having no ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await shippingProfileDirectoryGrpcAdapter.findExisting(
            STORE_ID_FIXTURE,
            [],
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
      describe('when called, and the find answers one shipping profile', () => {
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
                shippingProfiles: [
                  {
                    createdAt: undefined,
                    id: SHIPPING_PROFILE_ID_FIXTURE,
                    name: 'Standard',
                    storeId: STORE_ID_FIXTURE,
                    updatedAt: undefined,
                  },
                ],
              });

              return {};
            },
          );

          result = await shippingProfileDirectoryGrpcAdapter.findExisting(
            STORE_ID_FIXTURE,
            [SHIPPING_PROFILE_ID_FIXTURE, OTHER_SHIPPING_PROFILE_ID_FIXTURE],
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find by the ids and the store id with a 5-second deadline', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith(
            {
              filters: {
                ids: [
                  SHIPPING_PROFILE_ID_FIXTURE,
                  OTHER_SHIPPING_PROFILE_ID_FIXTURE,
                ],
                storeIds: [STORE_ID_FIXTURE],
              },
            },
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

          expect(options.deadline - startedAt).toBeGreaterThanOrEqual(5000);
          expect(options.deadline - startedAt).toBeLessThan(6000);
        });

        it('should return the ids of the shipping profiles found', () => {
          expect(result).toStrictEqual([SHIPPING_PROFILE_ID_FIXTURE]);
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
              await shippingProfileDirectoryGrpcAdapter.findExisting(
                STORE_ID_FIXTURE,
                [SHIPPING_PROFILE_ID_FIXTURE],
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw a ShippingProfileDirectoryUnavailableError caused by the failure', () => {
            expect(ShippingProfileDirectoryUnavailableError.is(thrown)).toBe(
              true,
            );
            expect((thrown as Error).cause).toBe(errorFixture);
          });
        },
      );
    });
  });
});

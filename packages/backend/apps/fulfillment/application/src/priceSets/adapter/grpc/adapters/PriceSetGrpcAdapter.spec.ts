import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { Metadata, type ServiceError, status } from '@grpc/grpc-js';
import { buildGrpcErrorMetadata } from '@pimiento/backend-grpc';
import {
  priceErrorDomain,
  PriceErrorReason,
  type PriceSetServiceClient,
} from '@pimiento/backend-price-currency-grpc';

import { PriceSetFixtures } from '../../../application/fixtures/PriceSetFixtures.js';
import { CurrencyNotFoundError } from '../../../application/models/CurrencyNotFoundError.js';
import { PriceInvalidError } from '../../../application/models/PriceInvalidError.js';
import { PriceServiceUnavailableError } from '../../../application/models/PriceServiceUnavailableError.js';
import { PriceSetGrpcAdapter } from './PriceSetGrpcAdapter.js';

type UnaryCallback = (error: ServiceError | null, response?: unknown) => void;

function answer(
  error: ServiceError | null,
  response?: unknown,
): (
  request: unknown,
  metadata: unknown,
  options: unknown,
  callback: UnaryCallback,
) => object {
  return (
    _request: unknown,
    _metadata: unknown,
    _options: unknown,
    callback: UnaryCallback,
  ): object => {
    callback(error, response);

    return {};
  };
}

function buildServiceError(code: status, metadata: Metadata): ServiceError {
  return Object.assign(new Error('call failed'), {
    code,
    details: 'call failed',
    metadata,
  });
}

function buildReasonMetadata(domain: string, reason: string): Metadata {
  const metadata: Metadata = new Metadata();

  for (const [key, value] of Object.entries(
    buildGrpcErrorMetadata(status.UNKNOWN, 'call failed', { domain, reason }),
  )) {
    metadata.set(key, value);
  }

  return metadata;
}

describe(PriceSetGrpcAdapter, () => {
  let createManyMock: ReturnType<typeof vitest.fn>;
  let deleteManyMock: ReturnType<typeof vitest.fn>;
  let updateMock: ReturnType<typeof vitest.fn>;
  let priceSetGrpcAdapter: PriceSetGrpcAdapter;

  beforeAll(() => {
    createManyMock = vitest.fn();
    deleteManyMock = vitest.fn();
    updateMock = vitest.fn();

    priceSetGrpcAdapter = new PriceSetGrpcAdapter({
      createMany: createManyMock,
      deleteMany: deleteManyMock,
      update: updateMock,
    } as unknown as PriceSetServiceClient);
  });

  describe('.createMany', () => {
    describe('having no price sets', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await priceSetGrpcAdapter.createMany([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the service', () => {
          expect(createManyMock).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having a price set', () => {
      describe('when called', () => {
        let result: unknown;
        let startedAt: number;

        beforeAll(async () => {
          startedAt = Date.now();

          createManyMock.mockImplementationOnce(
            answer(null, { priceSets: [{ id: PriceSetFixtures.anyId }] }),
          );

          result = await priceSetGrpcAdapter.createMany([
            PriceSetFixtures.anyToCreate,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should create the price set with a 5-second deadline', () => {
          expect(createManyMock).toHaveBeenCalledExactlyOnceWith(
            { priceSets: [{ prices: [PriceSetFixtures.anyPrice] }] },
            expect.anything(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );

          const [, , options]: [unknown, unknown, { deadline: number }] =
            createManyMock.mock.calls[0] as [
              unknown,
              unknown,
              { deadline: number },
            ];

          expect(options.deadline - startedAt).toBeGreaterThanOrEqual(5000);
          expect(options.deadline - startedAt).toBeLessThan(6000);
        });

        it('should return the price set ids', () => {
          expect(result).toStrictEqual([PriceSetFixtures.anyId]);
        });
      });

      describe.each<[string, () => unknown, (thrown: unknown) => boolean]>([
        [
          'CURRENCY_NOT_FOUND',
          () =>
            buildServiceError(
              status.NOT_FOUND,
              buildReasonMetadata(
                priceErrorDomain,
                PriceErrorReason[PriceErrorReason.CURRENCY_NOT_FOUND],
              ),
            ),
          (thrown: unknown): boolean => CurrencyNotFoundError.is(thrown),
        ],
        [
          'INVALID_PRICE',
          () =>
            buildServiceError(
              status.INVALID_ARGUMENT,
              buildReasonMetadata(
                priceErrorDomain,
                PriceErrorReason[PriceErrorReason.INVALID_PRICE],
              ),
            ),
          (thrown: unknown): boolean => PriceInvalidError.is(thrown),
        ],
        [
          'PRICE_DATABASE_UNAVAILABLE',
          () =>
            buildServiceError(
              status.UNAVAILABLE,
              buildReasonMetadata(
                priceErrorDomain,
                PriceErrorReason[PriceErrorReason.PRICE_DATABASE_UNAVAILABLE],
              ),
            ),
          (thrown: unknown): boolean => PriceServiceUnavailableError.is(thrown),
        ],
        [
          'CURRENCY_NOT_FOUND of another domain',
          () =>
            buildServiceError(
              status.NOT_FOUND,
              buildReasonMetadata(
                'another.domain.v1',
                PriceErrorReason[PriceErrorReason.CURRENCY_NOT_FOUND],
              ),
            ),
          (thrown: unknown): boolean => PriceServiceUnavailableError.is(thrown),
        ],
        [
          'no details',
          () => buildServiceError(status.DEADLINE_EXCEEDED, new Metadata()),
          (thrown: unknown): boolean => PriceServiceUnavailableError.is(thrown),
        ],
        [
          'an error that is not a service error',
          () => new Error('channel closed'),
          (thrown: unknown): boolean => PriceServiceUnavailableError.is(thrown),
        ],
      ])(
        'when called, and the service fails with %s',
        (
          _: string,
          buildErrorFixture: () => unknown,
          isExpectedError: (thrown: unknown) => boolean,
        ) => {
          let errorFixture: ServiceError;
          let thrown: unknown;

          beforeAll(async () => {
            errorFixture = buildErrorFixture() as ServiceError;

            createManyMock.mockImplementationOnce(answer(errorFixture));

            try {
              await priceSetGrpcAdapter.createMany([
                PriceSetFixtures.anyToCreate,
              ]);
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw the mapped error caused by the failure', () => {
            expect(isExpectedError(thrown)).toBe(true);
            expect((thrown as Error).cause).toBe(errorFixture);
          });
        },
      );
    });
  });

  describe('.deleteMany', () => {
    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await priceSetGrpcAdapter.deleteMany([]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the service', () => {
          expect(deleteManyMock).not.toHaveBeenCalled();
        });
      });
    });

    describe('having ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          deleteManyMock.mockImplementationOnce(answer(null, {}));

          result = await priceSetGrpcAdapter.deleteMany([
            PriceSetFixtures.anyId,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should delete the price sets', () => {
          expect(deleteManyMock).toHaveBeenCalledExactlyOnceWith(
            { ids: [PriceSetFixtures.anyId] },
            expect.anything(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });

  describe('.update', () => {
    describe('having a price set', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          updateMock.mockImplementationOnce(answer(null, {}));

          result = await priceSetGrpcAdapter.update({
            id: PriceSetFixtures.anyId,
            prices: [PriceSetFixtures.anyPrice],
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should update the price set', () => {
          expect(updateMock).toHaveBeenCalledExactlyOnceWith(
            {
              id: PriceSetFixtures.anyId,
              prices: [PriceSetFixtures.anyPrice],
            },
            expect.anything(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });
});

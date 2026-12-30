import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type PriceServiceClient } from '@pimiento/backend-price-currency-grpc';

import { PriceServiceUnavailableError } from '../../../../priceSets/application/models/PriceServiceUnavailableError.js';
import { PriceFixtures } from '../../../application/fixtures/PriceFixtures.js';
import { PriceDirectoryGrpcAdapter } from './PriceDirectoryGrpcAdapter.js';

type UnaryCallback = (error: Error | null, response?: unknown) => void;

function answer(
  error: Error | null,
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

describe(PriceDirectoryGrpcAdapter, () => {
  let findManyMock: ReturnType<typeof vitest.fn>;
  let priceDirectoryGrpcAdapter: PriceDirectoryGrpcAdapter;

  beforeAll(() => {
    findManyMock = vitest.fn();
    priceDirectoryGrpcAdapter = new PriceDirectoryGrpcAdapter({
      findMany: findManyMock,
    } as unknown as PriceServiceClient);
  });

  describe('.findByPriceSets', () => {
    describe('having no price set ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await priceDirectoryGrpcAdapter.findByPriceSets([]);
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

    describe('having more price set ids than one call takes', () => {
      describe('when called', () => {
        let priceSetIdsFixture: string[];

        let result: unknown;

        beforeAll(async () => {
          priceSetIdsFixture = Array.from(
            { length: 501 },
            (_: unknown, index: number): string => `price-set-${String(index)}`,
          );

          findManyMock
            .mockImplementationOnce(
              answer(null, {
                prices: [{ ...PriceFixtures.any, priceSetId: 'price-set-0' }],
              }),
            )
            .mockImplementationOnce(
              answer(null, {
                prices: [{ ...PriceFixtures.any, priceSetId: 'price-set-500' }],
              }),
            );

          result =
            await priceDirectoryGrpcAdapter.findByPriceSets(priceSetIdsFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the prices in several calls', () => {
          expect(
            findManyMock.mock.calls.map(([request]: unknown[]) => request),
          ).toStrictEqual([
            { filters: { priceSetIds: priceSetIdsFixture.slice(0, 500) } },
            { filters: { priceSetIds: ['price-set-500'] } },
          ]);
        });

        it('should return the prices of every call', () => {
          expect(result).toStrictEqual([
            { ...PriceFixtures.any, priceSetId: 'price-set-0' },
            { ...PriceFixtures.any, priceSetId: 'price-set-500' },
          ]);
        });
      });
    });

    describe('having a price set id', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockImplementationOnce(
            answer(null, {
              prices: [{ ...PriceFixtures.any, id: 'price-id' }],
            }),
          );

          result = await priceDirectoryGrpcAdapter.findByPriceSets([
            PriceFixtures.any.priceSetId,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the prices of the price set', () => {
          expect(findManyMock).toHaveBeenCalledExactlyOnceWith(
            { filters: { priceSetIds: [PriceFixtures.any.priceSetId] } },
            expect.anything(),
            { deadline: expect.any(Number) },
            expect.any(Function),
          );
        });

        it('should return the prices', () => {
          expect(result).toStrictEqual([PriceFixtures.any]);
        });
      });

      describe('when called, and the service fails', () => {
        let thrown: unknown;

        beforeAll(async () => {
          findManyMock.mockImplementationOnce(answer(new Error('failed')));

          try {
            await priceDirectoryGrpcAdapter.findByPriceSets([
              PriceFixtures.any.priceSetId,
            ]);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a PriceServiceUnavailableError', () => {
          expect(PriceServiceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });
  });
});

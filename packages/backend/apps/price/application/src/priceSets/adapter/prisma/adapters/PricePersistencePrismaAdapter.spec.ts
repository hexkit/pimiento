import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  Prisma,
  type Price as PrismaPrice,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { PriceFixtures } from '../../../application/fixtures/PriceFixtures.js';
import { PriceFindQuery } from '../../../application/models/PriceFindQuery.js';
import { PriceSetPersistenceUnavailableError } from '../../../application/models/PriceSetPersistenceUnavailableError.js';
import { type Price } from '../../../domain/models/Price.js';
import { PricePersistencePrismaAdapter } from './PricePersistencePrismaAdapter.js';

function priceRow(price: Price): PrismaPrice {
  return {
    created_at: price.createdAt,
    currency_code: price.currencyCode,
    decimals: price.decimals,
    id: price.id,
    price_set_id: price.priceSetId,
    updated_at: price.updatedAt,
    value: price.value,
  };
}

describe(PricePersistencePrismaAdapter, () => {
  let findManyMock: ReturnType<typeof vitest.fn>;
  let queryFixture: PriceFindQuery;
  let pricePersistencePrismaAdapter: PricePersistencePrismaAdapter;

  beforeAll(() => {
    findManyMock = vitest.fn();
    queryFixture = new PriceFindQuery({
      filters: { priceSetIds: [PriceFixtures.any.priceSetId] },
    });

    pricePersistencePrismaAdapter = new PricePersistencePrismaAdapter({
      price: { findMany: findManyMock },
    } as unknown as PrismaClient);
  });

  describe('.findMany', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        findManyMock.mockResolvedValueOnce([priceRow(PriceFixtures.any)]);

        result = await pricePersistencePrismaAdapter.findMany(queryFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call price.findMany()', () => {
        expect(findManyMock).toHaveBeenCalledExactlyOnceWith({
          orderBy: [{ currency_code: 'asc' }, { id: 'asc' }],
          where: { price_set_id: { in: [PriceFixtures.any.priceSetId] } },
        });
      });

      it('should return the prices', () => {
        expect(result).toStrictEqual([PriceFixtures.any]);
      });
    });

    describe('when called, and price.findMany() rejects with an unavailable error', () => {
      let thrown: unknown;

      beforeAll(async () => {
        findManyMock.mockRejectedValueOnce(
          new Prisma.PrismaClientKnownRequestError('Prisma request failed', {
            clientVersion: '7.10.1',
            code: 'P1001',
          }),
        );

        try {
          await pricePersistencePrismaAdapter.findMany(queryFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw PriceSetPersistenceUnavailableError', () => {
        expect(thrown).toBeInstanceOf(PriceSetPersistenceUnavailableError);
      });
    });

    describe('when called, and price.findMany() rejects with an unexpected error', () => {
      let errorFixture: Error;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = new Error('error fixture');
        findManyMock.mockRejectedValueOnce(errorFixture);

        try {
          await pricePersistencePrismaAdapter.findMany(queryFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw the error', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });

  describe('.findOne', () => {
    describe.each<[string, Price[], Price | null]>([
      ['a price', [PriceFixtures.any], PriceFixtures.any],
      ['no price', [], null],
    ])(
      'when called, and price.findMany() returns %s',
      (_: string, pricesFixture: Price[], expected: Price | null) => {
        let result: unknown;

        beforeAll(async () => {
          findManyMock.mockResolvedValueOnce(pricesFixture.map(priceRow));

          result = await pricePersistencePrismaAdapter.findOne(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first match or null', () => {
          expect(result).toStrictEqual(expected);
        });
      },
    );
  });
});

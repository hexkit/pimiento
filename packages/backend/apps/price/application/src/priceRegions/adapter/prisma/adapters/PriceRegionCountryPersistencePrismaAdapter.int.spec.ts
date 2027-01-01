import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';
import { env } from 'node:process';

import { parseEnvironment } from '@pimiento/backend-env';
import { PrismaPg } from '@prisma/adapter-pg';

import { type Environment } from '../../../../env/application/models/Environment.js';
import { processEnvironmentSchema } from '../../../../env/application/schemas/processEnvironmentSchema.js';
import { PrismaClient } from '../../../../generated/prisma/client.js';
import { PriceRegionCountryFindQuery } from '../../../application/models/PriceRegionCountryFindQuery.js';
import { type PriceRegionCountry } from '../../../domain/models/PriceRegionCountry.js';
import { PriceRegionCountryPersistencePrismaAdapter } from './PriceRegionCountryPersistencePrismaAdapter.js';

describe(PriceRegionCountryPersistencePrismaAdapter, () => {
  let currencyCode: string;
  let priceRegionCountryPersistencePrismaAdapter: PriceRegionCountryPersistencePrismaAdapter;
  let prismaClient: PrismaClient;

  async function createPriceRegion(
    storeId: string,
    countryCodes: readonly string[],
  ): Promise<string> {
    const regionId: string = randomUUID();

    await prismaClient.storeEntityRef.create({ data: { id: storeId } });
    await prismaClient.priceRegion.create({
      data: {
        countries: {
          create: countryCodes.map(
            (countryCode: string): { country_code: string } => ({
              country_code: countryCode,
            }),
          ),
        },
        currency_code: currencyCode,
        id: regionId,
        name: 'Iberia',
        store_id: storeId,
      },
    });

    return regionId;
  }

  beforeAll(async () => {
    const environment: Environment = parseEnvironment(
      processEnvironmentSchema,
      env,
    );

    prismaClient = new PrismaClient({
      adapter: new PrismaPg(environment.databaseUrl),
    });

    await prismaClient.$connect();

    priceRegionCountryPersistencePrismaAdapter =
      new PriceRegionCountryPersistencePrismaAdapter(prismaClient);

    currencyCode = `int-${randomUUID().slice(0, 8)}`;

    await prismaClient.currency.create({
      data: {
        code: currencyCode,
        decimal_digits: 2,
        name: currencyCode,
        native_symbol: currencyCode,
        symbol: currencyCode,
      },
    });
  });

  afterAll(async () => {
    await prismaClient.priceRegion.deleteMany({
      where: { currency_code: currencyCode },
    });
    await prismaClient.currency.delete({ where: { code: currencyCode } });
    await prismaClient.$disconnect();
  });

  describe('.findMany', () => {
    describe('having two stores with a price region for the same country', () => {
      let regionId: string;
      let storeId: string;

      beforeAll(async () => {
        storeId = randomUUID();
        regionId = await createPriceRegion(storeId, ['ES', 'PT']);

        await createPriceRegion(randomUUID(), ['ES']);
      });

      describe('when called with one of the stores and the country', () => {
        let result: PriceRegionCountry[];

        beforeAll(async () => {
          result = await priceRegionCountryPersistencePrismaAdapter.findMany(
            new PriceRegionCountryFindQuery({
              filters: { countryCodes: ['ES'], storeIds: [storeId] },
            }),
          );
        });

        it('should return only the entry of that store', () => {
          expect(result).toStrictEqual([
            { countryCode: 'ES', id: expect.any(String), regionId },
          ]);
        });
      });

      describe('when called with the store and the second page of 1', () => {
        let result: PriceRegionCountry[];

        beforeAll(async () => {
          result = await priceRegionCountryPersistencePrismaAdapter.findMany(
            new PriceRegionCountryFindQuery({
              filters: { storeIds: [storeId] },
              pagination: { page: 2, pageSize: 1 },
            }),
          );
        });

        it('should return only the second country by code', () => {
          expect(result).toStrictEqual([
            { countryCode: 'PT', id: expect.any(String), regionId },
          ]);
        });
      });

      describe('when called with a country in no price region of the store', () => {
        let result: PriceRegionCountry[];

        beforeAll(async () => {
          result = await priceRegionCountryPersistencePrismaAdapter.findMany(
            new PriceRegionCountryFindQuery({
              filters: { countryCodes: ['FR'], storeIds: [storeId] },
            }),
          );
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });
  });
});

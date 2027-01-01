import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';
import { env } from 'node:process';

import { parseEnvironment } from '@pimiento/backend-env';
import { PrismaPg } from '@prisma/adapter-pg';

import { type Environment } from '../../../../env/application/models/Environment.js';
import { processEnvironmentSchema } from '../../../../env/application/schemas/processEnvironmentSchema.js';
import { FulfillmentSetPersistencePrismaAdapter } from '../../../../fulfillmentSets/adapter/prisma/adapters/FulfillmentSetPersistencePrismaAdapter.js';
import { CreateManyFulfillmentSetCommand } from '../../../../fulfillmentSets/application/models/CreateManyFulfillmentSetCommand.js';
import {
  type GeoZone as PrismaGeoZone,
  PrismaClient,
} from '../../../../generated/prisma/client.js';
import { StockLocationPersistencePrismaAdapter } from '../../../../stockLocations/adapter/prisma/adapters/StockLocationPersistencePrismaAdapter.js';
import { StockLocationFixtures } from '../../../../stockLocations/application/fixtures/StockLocationFixtures.js';
import { CreateManyStockLocationCommand } from '../../../../stockLocations/application/models/CreateManyStockLocationCommand.js';
import { StoreEntityRefPersistencePrismaAdapter } from '../../../../storeEntityRefs/adapter/prisma/adapters/StoreEntityRefPersistencePrismaAdapter.js';
import { CreateManyServiceZoneCommand } from '../../../application/models/CreateManyServiceZoneCommand.js';
import { ServiceZoneFindQuery } from '../../../application/models/ServiceZoneFindQuery.js';
import { normalizePostalCode } from '../../../domain/calculations/normalizePostalCode.js';
import { type GeoZoneInclusionFilter } from '../../../domain/models/GeoZoneInclusionFilter.js';
import { GeoZoneType } from '../../../domain/models/GeoZoneType.js';
import { type ServiceZone } from '../../../domain/models/ServiceZone.js';
import { ServiceZonePersistencePrismaAdapter } from './ServiceZonePersistencePrismaAdapter.js';

const EVERY_SPACE: string =
  '\t\n\v\f\r \u00a0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u2028\u2029\u202f\u205f\u3000\ufeff';

describe(ServiceZonePersistencePrismaAdapter, () => {
  let cityServiceZone: ServiceZone;
  let regionServiceZone: ServiceZone;
  let storeId: string;
  let zipServiceZone: ServiceZone;
  let prismaClient: PrismaClient;
  let serviceZonePersistencePrismaAdapter: ServiceZonePersistencePrismaAdapter;

  beforeAll(async () => {
    const environment: Environment = parseEnvironment(
      processEnvironmentSchema,
      env,
    );

    prismaClient = new PrismaClient({
      adapter: new PrismaPg(environment.databaseUrl),
    });

    await prismaClient.$connect();

    serviceZonePersistencePrismaAdapter =
      new ServiceZonePersistencePrismaAdapter(prismaClient);

    const fulfillmentSetId: string = randomUUID();
    const stockLocationId: string = randomUUID();
    storeId = randomUUID();
    cityServiceZone = { fulfillmentSetId, id: randomUUID(), name: 'City' };
    regionServiceZone = { fulfillmentSetId, id: randomUUID(), name: 'Region' };
    zipServiceZone = { fulfillmentSetId, id: randomUUID(), name: 'Zip' };

    await new StoreEntityRefPersistencePrismaAdapter(prismaClient).add([
      storeId,
    ]);
    await new StockLocationPersistencePrismaAdapter(prismaClient).createMany(
      new CreateManyStockLocationCommand([
        {
          address: StockLocationFixtures.any.address,
          id: stockLocationId,
          name: StockLocationFixtures.any.name,
          storeId,
        },
      ]),
    );
    await new FulfillmentSetPersistencePrismaAdapter(prismaClient).createMany(
      new CreateManyFulfillmentSetCommand([
        { id: fulfillmentSetId, name: 'Shipping', stockLocationId, storeId },
      ]),
    );
    await serviceZonePersistencePrismaAdapter.createMany(
      new CreateManyServiceZoneCommand({
        serviceZones: [
          {
            ...cityServiceZone,
            geoZones: [
              {
                city: 'Alcalá de Henares',
                country_code: 'ES',
                id: randomUUID(),
                province_code: 'M',
                serviceZone: cityServiceZone,
                type: GeoZoneType.city,
              },
            ],
          },
          {
            ...regionServiceZone,
            geoZones: [
              {
                country_code: 'ES',
                id: randomUUID(),
                province_code: 'MD',
                serviceZone: regionServiceZone,
                type: GeoZoneType.province,
              },
            ],
          },
          {
            ...zipServiceZone,
            geoZones: [
              {
                city: 'Edinburgh',
                country_code: 'GB',
                id: randomUUID(),
                province_code: 'SCT',
                serviceZone: zipServiceZone,
                type: GeoZoneType.zip,
                zip: 'EH6 5DT',
              },
            ],
          },
        ],
        storeId,
      }),
    );
  });

  afterAll(async () => {
    await prismaClient.$disconnect();
  });

  describe('.findMany', () => {
    describe.each<[string, GeoZoneInclusionFilter, string[]]>([
      [
        'a province inside the region',
        {
          country_code: 'ES',
          province_code: 'M',
          type: GeoZoneType.province,
        },
        ['Region'],
      ],
      [
        'the city in another case and with a space after it',
        {
          city: 'ALCALÁ DE HENARES ',
          country_code: 'ES',
          province_code: 'M',
          type: GeoZoneType.city,
        },
        ['City', 'Region'],
      ],
      [
        'a city that is a LIKE pattern',
        {
          city: 'Alcal%',
          country_code: 'ES',
          province_code: 'M',
          type: GeoZoneType.city,
        },
        ['Region'],
      ],
      [
        'a province outside the region',
        {
          country_code: 'ES',
          province_code: 'B',
          type: GeoZoneType.province,
        },
        [],
      ],
      [
        'the zip without its inner space, in a council inside the region',
        {
          city: 'Edinburgh',
          country_code: 'GB',
          province_code: 'EDH',
          type: GeoZoneType.zip,
          zip: 'eh65dt',
        },
        ['Zip'],
      ],
      [
        'another zip of the same city',
        {
          city: 'Edinburgh',
          country_code: 'GB',
          province_code: 'EDH',
          type: GeoZoneType.zip,
          zip: 'EH6 5DU',
        },
        [],
      ],
    ])(
      'having %s',
      (
        _: string,
        includeGeoZones: GeoZoneInclusionFilter,
        expectedNames: string[],
      ) => {
        describe('when called', () => {
          let result: ServiceZone[];

          beforeAll(async () => {
            result = await serviceZonePersistencePrismaAdapter.findMany(
              new ServiceZoneFindQuery({
                filters: { includeGeoZones, storeIds: [storeId] },
              }),
            );
          });

          it('should return the service zones that cover it', () => {
            expect(
              result.map(({ name }: ServiceZone): string => name),
            ).toStrictEqual(expectedNames);
          });
        });
      },
    );
  });

  describe('having a zip with every kind of space, a hyphen and lower case', () => {
    describe('when it is stored without its compared form', () => {
      let zip: string;
      let result: PrismaGeoZone;

      beforeAll(async () => {
        zip = `eh6${EVERY_SPACE}-5dt`;
        result = await prismaClient.geoZone.create({
          data: {
            city: 'Edinburgh',
            country_code: 'GB',
            province_code: 'EDH',
            service_zone_id: cityServiceZone.id,
            type: 'zip',
            zip,
          },
        });
      });

      afterAll(async () => {
        await prismaClient.geoZone.delete({ where: { id: result.id } });
      });

      it('should have the form that normalizePostalCode() builds', () => {
        expect(result.normalized_zip).toBe(normalizePostalCode(zip));
      });
    });
  });

  describe.each<[string, string]>([
    ['before', `${EVERY_SPACE}Madrid`],
    ['after', `Madrid${EVERY_SPACE}`],
  ])('having a city with spaces %s it', (_: string, city: string) => {
    describe('when it is stored', () => {
      let result: unknown;

      beforeAll(async () => {
        try {
          await prismaClient.geoZone.create({
            data: {
              city,
              country_code: 'ES',
              province_code: 'M',
              service_zone_id: cityServiceZone.id,
              type: 'city',
            },
          });
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should be refused', () => {
        expect(String(result)).toContain('GeoZone_city_trimmed_check');
      });
    });
  });
});

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';
import { env } from 'node:process';

import { parseEnvironment } from '@pimiento/backend-env';
import { PrismaPg } from '@prisma/adapter-pg';

import { type Environment } from '../../../../env/application/models/Environment.js';
import { processEnvironmentSchema } from '../../../../env/application/schemas/processEnvironmentSchema.js';
import { FulfillmentSetPersistencePrismaAdapter } from '../../../../fulfillmentSets/adapter/prisma/adapters/FulfillmentSetPersistencePrismaAdapter.js';
import { CreateManyFulfillmentSetCommand } from '../../../../fulfillmentSets/application/models/CreateManyFulfillmentSetCommand.js';
import { UpdateFulfillmentSetCommand } from '../../../../fulfillmentSets/application/models/UpdateFulfillmentSetCommand.js';
import { PrismaClient } from '../../../../generated/prisma/client.js';
import { ServiceZonePersistencePrismaAdapter } from '../../../../serviceZones/adapter/prisma/adapters/ServiceZonePersistencePrismaAdapter.js';
import { CreateManyServiceZoneCommand } from '../../../../serviceZones/application/models/CreateManyServiceZoneCommand.js';
import { ShippingProfilePersistencePrismaAdapter } from '../../../../shippingProfiles/adapter/prisma/adapters/ShippingProfilePersistencePrismaAdapter.js';
import { CreateManyShippingProfileCommand } from '../../../../shippingProfiles/application/models/CreateManyShippingProfileCommand.js';
import { StockLocationPersistencePrismaAdapter } from '../../../../stockLocations/adapter/prisma/adapters/StockLocationPersistencePrismaAdapter.js';
import { StockLocationFixtures } from '../../../../stockLocations/application/fixtures/StockLocationFixtures.js';
import { CreateManyStockLocationCommand } from '../../../../stockLocations/application/models/CreateManyStockLocationCommand.js';
import { StoreEntityRefPersistencePrismaAdapter } from '../../../../storeEntityRefs/adapter/prisma/adapters/StoreEntityRefPersistencePrismaAdapter.js';
import { ShippingOptionFindQuery } from '../../../application/models/ShippingOptionFindQuery.js';
import { type ShippingOption } from '../../../domain/models/ShippingOption.js';
import { ShippingOptionPersistencePrismaAdapter } from './ShippingOptionPersistencePrismaAdapter.js';

describe(ShippingOptionPersistencePrismaAdapter, () => {
  let fulfillmentSetId: string;
  let fulfillmentSetPersistencePrismaAdapter: FulfillmentSetPersistencePrismaAdapter;
  let newStockLocationId: string;
  let prismaClient: PrismaClient;
  let shippingOptionId: string;
  let shippingOptionPersistencePrismaAdapter: ShippingOptionPersistencePrismaAdapter;
  let stockLocationId: string;
  let storeId: string;

  beforeAll(async () => {
    const environment: Environment = parseEnvironment(
      processEnvironmentSchema,
      env,
    );

    prismaClient = new PrismaClient({
      adapter: new PrismaPg(environment.databaseUrl),
    });

    await prismaClient.$connect();

    fulfillmentSetPersistencePrismaAdapter =
      new FulfillmentSetPersistencePrismaAdapter(prismaClient);
    shippingOptionPersistencePrismaAdapter =
      new ShippingOptionPersistencePrismaAdapter(prismaClient);

    const serviceZoneId: string = randomUUID();
    const shippingProfileId: string = randomUUID();

    fulfillmentSetId = randomUUID();
    newStockLocationId = randomUUID();
    shippingOptionId = randomUUID();
    stockLocationId = randomUUID();
    storeId = randomUUID();

    await new StoreEntityRefPersistencePrismaAdapter(prismaClient).add([
      storeId,
    ]);
    await new StockLocationPersistencePrismaAdapter(prismaClient).createMany(
      new CreateManyStockLocationCommand(
        [stockLocationId, newStockLocationId].map((id: string) => ({
          address: StockLocationFixtures.any.address,
          id,
          name: `Warehouse ${id}`,
          storeId,
        })),
      ),
    );
    await fulfillmentSetPersistencePrismaAdapter.createMany(
      new CreateManyFulfillmentSetCommand([
        { id: fulfillmentSetId, name: 'Shipping', stockLocationId, storeId },
      ]),
    );
    await new ServiceZonePersistencePrismaAdapter(prismaClient).createMany(
      new CreateManyServiceZoneCommand({
        serviceZones: [
          { fulfillmentSetId, geoZones: [], id: serviceZoneId, name: 'Spain' },
        ],
        storeId,
      }),
    );
    await new ShippingProfilePersistencePrismaAdapter(prismaClient).createMany(
      new CreateManyShippingProfileCommand([
        { id: shippingProfileId, name: 'Default', storeId },
      ]),
    );
    await shippingOptionPersistencePrismaAdapter.createMany([
      {
        id: shippingOptionId,
        name: 'Express',
        priceSetId: randomUUID(),
        serviceZoneId,
        shippingProfileId,
        storeId,
      },
    ]);
  });

  afterAll(async () => {
    await prismaClient.$disconnect();
  });

  describe('.findOne', () => {
    describe('having a shipping option whose fulfillment set changes its stock location', () => {
      describe('when called before and after the change', () => {
        let results: (ShippingOption | null)[];

        beforeAll(async () => {
          const query: ShippingOptionFindQuery = new ShippingOptionFindQuery({
            filters: { ids: [shippingOptionId] },
          });

          results = [
            await shippingOptionPersistencePrismaAdapter.findOne(query),
          ];

          await fulfillmentSetPersistencePrismaAdapter.update(
            new UpdateFulfillmentSetCommand({
              id: fulfillmentSetId,
              name: undefined,
              stockLocationId: newStockLocationId,
              storeId,
            }),
          );

          results.push(
            await shippingOptionPersistencePrismaAdapter.findOne(query),
          );
        });

        it('should return the stock location of the fulfillment set each time', () => {
          expect(
            results.map(
              (shippingOption: ShippingOption | null): string | undefined =>
                shippingOption?.stockLocationId,
            ),
          ).toStrictEqual([stockLocationId, newStockLocationId]);
        });
      });
    });
  });
});

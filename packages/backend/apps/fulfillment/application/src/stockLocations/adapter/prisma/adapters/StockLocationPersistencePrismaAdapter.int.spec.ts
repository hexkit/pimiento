import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';
import { env } from 'node:process';
import { isDeepStrictEqual } from 'node:util';

import { parseEnvironment } from '@pimiento/backend-env';
import { PrismaPg } from '@prisma/adapter-pg';

import { type Environment } from '../../../../env/application/models/Environment.js';
import { processEnvironmentSchema } from '../../../../env/application/schemas/processEnvironmentSchema.js';
import { FulfillmentSetPersistencePrismaAdapter } from '../../../../fulfillmentSets/adapter/prisma/adapters/FulfillmentSetPersistencePrismaAdapter.js';
import { CreateManyFulfillmentSetCommand } from '../../../../fulfillmentSets/application/models/CreateManyFulfillmentSetCommand.js';
import { UpdateFulfillmentSetCommand } from '../../../../fulfillmentSets/application/models/UpdateFulfillmentSetCommand.js';
import { PrismaClient } from '../../../../generated/prisma/client.js';
import { StoreEntityRefPersistencePrismaAdapter } from '../../../../storeEntityRefs/adapter/prisma/adapters/StoreEntityRefPersistencePrismaAdapter.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { StockLocationFixtures } from '../../../application/fixtures/StockLocationFixtures.js';
import { CreateManyStockLocationCommand } from '../../../application/models/CreateManyStockLocationCommand.js';
import { type CreateStockLocationCommand } from '../../../application/models/CreateStockLocationCommand.js';
import { DeleteManyStockLocationCommand } from '../../../application/models/DeleteManyStockLocationCommand.js';
import { StockLocationFindQuery } from '../../../application/models/StockLocationFindQuery.js';
import { StockLocationInUseError } from '../../../application/models/StockLocationInUseError.js';
import { StockLocationNotFoundError } from '../../../application/models/StockLocationNotFoundError.js';
import { type StockLocation } from '../../../domain/models/StockLocation.js';
import { StockLocationPersistencePrismaAdapter } from './StockLocationPersistencePrismaAdapter.js';

const RACE_ROUNDS: number = 20;

interface RaceOutcome {
  isCreated: boolean;
  isCreationRefused: boolean;
  isDeleted: boolean;
  isDeletionRefused: boolean;
}

const ALLOWED_RACE_OUTCOMES: readonly RaceOutcome[] = [
  {
    isCreated: true,
    isCreationRefused: false,
    isDeleted: false,
    isDeletionRefused: true,
  },
  {
    isCreated: false,
    isCreationRefused: true,
    isDeleted: true,
    isDeletionRefused: false,
  },
];

interface StoreScenario {
  fulfillmentSetId: string;
  stockLocationId: string;
  storeId: string;
}

async function catchError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;

    return undefined;
  } catch (error: unknown) {
    return error;
  }
}

describe(StockLocationPersistencePrismaAdapter, () => {
  let prismaClient: PrismaClient;
  let fulfillmentSetPersistencePrismaAdapter: FulfillmentSetPersistencePrismaAdapter;
  let stockLocationPersistencePrismaAdapter: StockLocationPersistencePrismaAdapter;
  let storeEntityRefPersistencePrismaAdapter: StoreEntityRefPersistencePrismaAdapter;

  async function createStockLocation(): Promise<StoreScenario> {
    const scenario: StoreScenario = {
      fulfillmentSetId: randomUUID(),
      stockLocationId: randomUUID(),
      storeId: randomUUID(),
    };

    await storeEntityRefPersistencePrismaAdapter.add([scenario.storeId]);
    await stockLocationPersistencePrismaAdapter.createMany(
      new CreateManyStockLocationCommand([
        {
          address: StockLocationFixtures.any.address,
          id: scenario.stockLocationId,
          name: StockLocationFixtures.any.name,
          storeId: scenario.storeId,
        },
      ]),
    );

    return scenario;
  }

  async function createFulfillmentSet({
    fulfillmentSetId,
    stockLocationId,
    storeId,
  }: StoreScenario): Promise<void> {
    await fulfillmentSetPersistencePrismaAdapter.createMany(
      new CreateManyFulfillmentSetCommand([
        { id: fulfillmentSetId, name: 'Shipping', stockLocationId, storeId },
      ]),
    );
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

    fulfillmentSetPersistencePrismaAdapter =
      new FulfillmentSetPersistencePrismaAdapter(prismaClient);
    stockLocationPersistencePrismaAdapter =
      new StockLocationPersistencePrismaAdapter(prismaClient);
    storeEntityRefPersistencePrismaAdapter =
      new StoreEntityRefPersistencePrismaAdapter(prismaClient);
  });

  afterAll(async () => {
    await prismaClient.$disconnect();
  });

  describe('having a stock location that a fulfillment set uses', () => {
    let scenario: StoreScenario;

    beforeAll(async () => {
      scenario = await createStockLocation();

      await createFulfillmentSet(scenario);
    });

    describe('when the stock location is deleted', () => {
      let thrown: unknown;

      beforeAll(async () => {
        thrown = await catchError(
          stockLocationPersistencePrismaAdapter.deleteMany(
            new DeleteManyStockLocationCommand({
              ids: [scenario.stockLocationId],
              storeId: scenario.storeId,
            }),
          ),
        );
      });

      it('should throw a StockLocationInUseError', () => {
        expect(StockLocationInUseError.is(thrown)).toBe(true);
      });
    });

    describe('when the fulfillment set changes to a stock location of another store', () => {
      let thrown: unknown;

      beforeAll(async () => {
        const anotherScenario: StoreScenario = await createStockLocation();

        thrown = await catchError(
          fulfillmentSetPersistencePrismaAdapter.update(
            new UpdateFulfillmentSetCommand({
              id: scenario.fulfillmentSetId,
              stockLocationId: anotherScenario.stockLocationId,
              storeId: scenario.storeId,
            }),
          ),
        );
      });

      it('should throw a StockLocationNotFoundError', () => {
        expect(StockLocationNotFoundError.is(thrown)).toBe(true);
      });
    });
  });

  describe('having a fulfillment set of another store', () => {
    describe('when it is created with the stock location', () => {
      let thrown: unknown;

      beforeAll(async () => {
        const [scenario, anotherScenario]: [StoreScenario, StoreScenario] =
          await Promise.all([createStockLocation(), createStockLocation()]);

        thrown = await catchError(
          createFulfillmentSet({
            ...scenario,
            storeId: anotherScenario.storeId,
          }),
        );
      });

      it('should throw a StockLocationNotFoundError', () => {
        expect(StockLocationNotFoundError.is(thrown)).toBe(true);
      });
    });
  });

  describe('having a store with a stock location in use', () => {
    describe('when the store is removed', () => {
      let scenario: StoreScenario;

      beforeAll(async () => {
        scenario = await createStockLocation();

        await createFulfillmentSet(scenario);
        await storeEntityRefPersistencePrismaAdapter.remove([scenario.storeId]);
      });

      it('should delete the stock location', async () => {
        await expect(
          stockLocationPersistencePrismaAdapter.findMany({
            filters: { storeIds: [scenario.storeId] },
            pagination: undefined,
          }),
        ).resolves.toStrictEqual([]);
      });

      it('should delete the fulfillment set', async () => {
        await expect(
          fulfillmentSetPersistencePrismaAdapter.findMany({
            filters: { storeIds: [scenario.storeId] },
            pagination: undefined,
          }),
        ).resolves.toStrictEqual([]);
      });
    });
  });

  describe('having stock locations of a store with different names', () => {
    describe('when they are found by a part of a name', () => {
      let result: StockLocation[];

      beforeAll(async () => {
        const storeId: string = randomUUID();

        await storeEntityRefPersistencePrismaAdapter.add([storeId]);
        await stockLocationPersistencePrismaAdapter.createMany(
          new CreateManyStockLocationCommand(
            ['Madrid 100% warehouse', 'Lisbon shop', 'Madrid 100 depot'].map(
              (name: string): CreateStockLocationCommand => ({
                address: StockLocationFixtures.any.address,
                id: randomUUID(),
                name,
                storeId,
              }),
            ),
          ),
        );

        result = await stockLocationPersistencePrismaAdapter.findMany(
          new StockLocationFindQuery({
            filters: { nameLike: 'madrid 100%', storeIds: [storeId] },
          }),
        );
      });

      it('should answer only the names that contain it literally, ignoring case', () => {
        expect(
          result.map(
            (stockLocation: StockLocation): string => stockLocation.name,
          ),
        ).toStrictEqual(['Madrid 100% warehouse']);
      });
    });
  });

  describe('having a creation of a fulfillment set racing the deletion of its stock location', () => {
    describe('when both run concurrently, many times', () => {
      let outcomes: [StoreScenario, unknown, unknown][];

      beforeAll(async () => {
        const scenarios: StoreScenario[] = await Promise.all(
          Array.from(
            { length: RACE_ROUNDS },
            async (): Promise<StoreScenario> => createStockLocation(),
          ),
        );

        outcomes = await Promise.all(
          scenarios.map(
            async (
              scenario: StoreScenario,
            ): Promise<[StoreScenario, unknown, unknown]> => [
              scenario,
              ...(await Promise.all([
                catchError(createFulfillmentSet(scenario)),
                catchError(
                  stockLocationPersistencePrismaAdapter.deleteMany(
                    new DeleteManyStockLocationCommand({
                      ids: [scenario.stockLocationId],
                      storeId: scenario.storeId,
                    }),
                  ),
                ),
              ])),
            ],
          ),
        );
      });

      it('should let exactly one of them win each time', () => {
        expect(
          outcomes.filter(
            ([, creationError, deletionError]: [
              StoreScenario,
              unknown,
              unknown,
            ]): boolean =>
              !ALLOWED_RACE_OUTCOMES.some(
                (allowedOutcome: RaceOutcome): boolean =>
                  isDeepStrictEqual(
                    {
                      isCreated: creationError === undefined,
                      isCreationRefused:
                        StockLocationNotFoundError.is(creationError),
                      isDeleted: deletionError === undefined,
                      isDeletionRefused:
                        StockLocationInUseError.is(deletionError),
                    },
                    allowedOutcome,
                  ),
              ),
          ),
        ).toStrictEqual([]);
      });
    });
  });

  describe('having a store that does not exist', () => {
    describe('when a fulfillment set is created for it', () => {
      let thrown: unknown;

      beforeAll(async () => {
        const scenario: StoreScenario = await createStockLocation();

        await storeEntityRefPersistencePrismaAdapter.remove([scenario.storeId]);

        thrown = await catchError(createFulfillmentSet(scenario));
      });

      it('should throw a StoreNotFoundError', () => {
        expect(StoreNotFoundError.is(thrown)).toBe(true);
      });
    });
  });
});

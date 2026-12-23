import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';
import { env } from 'node:process';

import { parseEnvironment } from '@pimiento/backend-env';
import { PrismaPg } from '@prisma/adapter-pg';

import { type Environment } from '../../../../env/application/models/Environment.js';
import { processEnvironmentSchema } from '../../../../env/application/schemas/processEnvironmentSchema.js';
import { PrismaClient } from '../../../../generated/prisma/client.js';
import { StoreEntityRefPersistencePrismaAdapter } from './StoreEntityRefPersistencePrismaAdapter.js';

const hasDatabaseUrl: boolean =
  env['PIMIENTO_FULFILLMENT_DATABASE_URL'] !== undefined;
const RACE_ROUNDS: number = 20;

describe.skipIf(!hasDatabaseUrl)(StoreEntityRefPersistencePrismaAdapter, () => {
  let prismaClient: PrismaClient;
  let storeEntityRefPersistencePrismaAdapter: StoreEntityRefPersistencePrismaAdapter;

  beforeAll(async () => {
    const environment: Environment = parseEnvironment(
      processEnvironmentSchema,
      env,
    );

    prismaClient = new PrismaClient({
      adapter: new PrismaPg(environment.databaseUrl),
    });

    await prismaClient.$connect();

    storeEntityRefPersistencePrismaAdapter =
      new StoreEntityRefPersistencePrismaAdapter(prismaClient);
  });

  afterAll(async () => {
    await prismaClient.$disconnect();
  });

  describe('having a resolve racing a removal of the same store', () => {
    describe('when both run concurrently, many times', () => {
      let storeIds: string[];

      beforeAll(async () => {
        storeIds = Array.from({ length: RACE_ROUNDS }, (): string =>
          randomUUID(),
        );

        await Promise.all(
          storeIds.map(async (storeId: string): Promise<void> => {
            await Promise.all([
              storeEntityRefPersistencePrismaAdapter.add([storeId]),
              storeEntityRefPersistencePrismaAdapter.remove([storeId]),
            ]);
          }),
        );
      });

      it('should leave no reference to any removed store', async () => {
        await expect(
          storeEntityRefPersistencePrismaAdapter.findMany({
            filters: { ids: storeIds },
          }),
        ).resolves.toStrictEqual([]);
      });

      it('should refuse a later add for any removed store', async () => {
        await expect(
          storeEntityRefPersistencePrismaAdapter.add(storeIds),
        ).resolves.toStrictEqual([]);
      });
    });
  });
});

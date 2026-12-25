import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';
import { env } from 'node:process';

import { parseEnvironment } from '@pimiento/backend-env';
import { PrismaPg } from '@prisma/adapter-pg';

import { type Environment } from '../../../../env/application/models/Environment.js';
import { processEnvironmentSchema } from '../../../../env/application/schemas/processEnvironmentSchema.js';
import { PrismaClient } from '../../../../generated/prisma/client.js';
import { ShippingProfileEntityRefPersistencePrismaAdapter } from './ShippingProfileEntityRefPersistencePrismaAdapter.js';

const RACE_ROUNDS: number = 20;

describe(ShippingProfileEntityRefPersistencePrismaAdapter, () => {
  let prismaClient: PrismaClient;
  let shippingProfileEntityRefPersistencePrismaAdapter: ShippingProfileEntityRefPersistencePrismaAdapter;

  beforeAll(async () => {
    const environment: Environment = parseEnvironment(
      processEnvironmentSchema,
      env,
    );

    prismaClient = new PrismaClient({
      adapter: new PrismaPg(environment.databaseUrl),
    });

    await prismaClient.$connect();

    shippingProfileEntityRefPersistencePrismaAdapter =
      new ShippingProfileEntityRefPersistencePrismaAdapter(prismaClient);
  });

  afterAll(async () => {
    await prismaClient.$disconnect();
  });

  describe('having a resolve racing a removal of the same shipping profile', () => {
    describe('when both run concurrently, many times', () => {
      let shippingProfileIds: string[];

      beforeAll(async () => {
        shippingProfileIds = Array.from({ length: RACE_ROUNDS }, (): string =>
          randomUUID(),
        );

        await Promise.all(
          shippingProfileIds.map(
            async (shippingProfileId: string): Promise<void> => {
              await Promise.all([
                shippingProfileEntityRefPersistencePrismaAdapter.add([
                  shippingProfileId,
                ]),
                shippingProfileEntityRefPersistencePrismaAdapter.remove([
                  shippingProfileId,
                ]),
              ]);
            },
          ),
        );
      });

      it('should leave no reference to any removed shipping profile', async () => {
        await expect(
          shippingProfileEntityRefPersistencePrismaAdapter.findMany({
            filters: { ids: shippingProfileIds },
          }),
        ).resolves.toStrictEqual([]);
      });

      it('should refuse a later add for any removed shipping profile', async () => {
        await expect(
          shippingProfileEntityRefPersistencePrismaAdapter.add(
            shippingProfileIds,
          ),
        ).resolves.toStrictEqual([]);
      });
    });
  });
});

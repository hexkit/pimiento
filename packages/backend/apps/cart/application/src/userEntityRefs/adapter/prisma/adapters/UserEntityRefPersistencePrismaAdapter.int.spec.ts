import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';
import { env } from 'node:process';

import { parseEnvironment } from '@pimiento/backend-env';
import { PrismaPg } from '@prisma/adapter-pg';

import { type Environment } from '../../../../env/application/models/Environment.js';
import { processEnvironmentSchema } from '../../../../env/application/schemas/processEnvironmentSchema.js';
import { PrismaClient } from '../../../../generated/prisma/client.js';
import { UserEntityRefPersistencePrismaAdapter } from './UserEntityRefPersistencePrismaAdapter.js';

const RACE_ROUNDS: number = 20;

describe(UserEntityRefPersistencePrismaAdapter, () => {
  let prismaClient: PrismaClient;
  let userEntityRefPersistencePrismaAdapter: UserEntityRefPersistencePrismaAdapter;

  beforeAll(async () => {
    const environment: Environment = parseEnvironment(
      processEnvironmentSchema,
      env,
    );

    prismaClient = new PrismaClient({
      adapter: new PrismaPg(environment.databaseUrl),
    });

    await prismaClient.$connect();

    userEntityRefPersistencePrismaAdapter =
      new UserEntityRefPersistencePrismaAdapter(prismaClient);
  });

  afterAll(async () => {
    await prismaClient.$disconnect();
  });

  describe('having a resolve racing a removal of the same user', () => {
    describe('when both run concurrently, many times', () => {
      let userIds: string[];

      beforeAll(async () => {
        userIds = Array.from({ length: RACE_ROUNDS }, (): string =>
          randomUUID(),
        );

        await Promise.all(
          userIds.map(async (userId: string): Promise<void> => {
            await Promise.all([
              userEntityRefPersistencePrismaAdapter.add([userId]),
              userEntityRefPersistencePrismaAdapter.remove([userId]),
            ]);
          }),
        );
      });

      it('should leave no reference to any removed user', async () => {
        await expect(
          userEntityRefPersistencePrismaAdapter.findMany({
            filters: { ids: userIds },
          }),
        ).resolves.toStrictEqual([]);
      });

      it('should refuse a later add for any removed user', async () => {
        await expect(
          userEntityRefPersistencePrismaAdapter.add(userIds),
        ).resolves.toStrictEqual([]);
      });
    });
  });
});

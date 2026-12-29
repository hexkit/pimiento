import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';
import { env } from 'node:process';

import { parseEnvironment } from '@pimiento/backend-env';
import { PrismaPg } from '@prisma/adapter-pg';

import { type Environment } from '../../../../env/application/models/Environment.js';
import { processEnvironmentSchema } from '../../../../env/application/schemas/processEnvironmentSchema.js';
import { PrismaClient } from '../../../../generated/prisma/client.js';
import { TaxClassEntityRefPersistencePrismaAdapter } from './TaxClassEntityRefPersistencePrismaAdapter.js';

const RACE_ROUNDS: number = 20;

describe(TaxClassEntityRefPersistencePrismaAdapter, () => {
  let prismaClient: PrismaClient;
  let taxClassEntityRefPersistencePrismaAdapter: TaxClassEntityRefPersistencePrismaAdapter;

  beforeAll(async () => {
    const environment: Environment = parseEnvironment(
      processEnvironmentSchema,
      env,
    );

    prismaClient = new PrismaClient({
      adapter: new PrismaPg(environment.databaseUrl),
    });

    await prismaClient.$connect();

    taxClassEntityRefPersistencePrismaAdapter =
      new TaxClassEntityRefPersistencePrismaAdapter(prismaClient);
  });

  afterAll(async () => {
    await prismaClient.$disconnect();
  });

  describe('having a resolve racing a removal of the same tax class', () => {
    describe('when both run concurrently, many times', () => {
      let taxClassIds: string[];

      beforeAll(async () => {
        taxClassIds = Array.from({ length: RACE_ROUNDS }, (): string =>
          randomUUID(),
        );

        await Promise.all(
          taxClassIds.map(async (taxClassId: string): Promise<void> => {
            await Promise.all([
              taxClassEntityRefPersistencePrismaAdapter.add([taxClassId]),
              taxClassEntityRefPersistencePrismaAdapter.remove([taxClassId]),
            ]);
          }),
        );
      });

      it('should leave no reference to any removed tax class', async () => {
        await expect(
          taxClassEntityRefPersistencePrismaAdapter.findMany({
            filters: { ids: taxClassIds },
          }),
        ).resolves.toStrictEqual([]);
      });

      it('should refuse a later add for any removed tax class', async () => {
        await expect(
          taxClassEntityRefPersistencePrismaAdapter.add(taxClassIds),
        ).resolves.toStrictEqual([]);
      });
    });
  });
});

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { env } from 'node:process';

import { parseEnvironment } from '@pimiento/backend-env';
import { PrismaPg } from '@prisma/adapter-pg';

import { processEnvironmentSchema } from '../../../../env/application/schemas/processEnvironmentSchema.js';
import { PrismaClient } from '../../../../generated/prisma/client.js';
import { SnapshotVersionPrismaAdapter } from './SnapshotVersionPrismaAdapter.js';

describe(SnapshotVersionPrismaAdapter, () => {
  let prismaClient: PrismaClient;

  beforeAll(() => {
    prismaClient = new PrismaClient({
      adapter: new PrismaPg(
        parseEnvironment(processEnvironmentSchema, env).databaseUrl,
      ),
    });
  });

  afterAll(async () => {
    await prismaClient.$disconnect();
  });

  describe('.take', () => {
    describe('when called twice', () => {
      let firstVersion: number;
      let secondVersion: number;

      beforeAll(async () => {
        const adapter: SnapshotVersionPrismaAdapter =
          new SnapshotVersionPrismaAdapter(prismaClient);

        firstVersion = await adapter.take();
        secondVersion = await adapter.take();
      });

      it('should return a safe integer', () => {
        expect(Number.isSafeInteger(firstVersion)).toBe(true);
      });

      it('should return a greater version the second time', () => {
        expect(secondVersion).toBeGreaterThan(firstVersion);
      });
    });
  });
});

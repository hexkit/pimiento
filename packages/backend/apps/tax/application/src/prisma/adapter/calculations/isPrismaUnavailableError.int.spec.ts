import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { env } from 'node:process';

import { parseEnvironment } from '@pimiento/backend-env';
import { PrismaPg } from '@prisma/adapter-pg';

import { processEnvironmentSchema } from '../../../env/application/schemas/processEnvironmentSchema.js';
import { PrismaClient } from '../../../generated/prisma/client.js';
import { isPrismaUnavailableError } from './isPrismaUnavailableError.js';

const MAXIMUM_WAIT_MS: number = 100;

describe(isPrismaUnavailableError, () => {
  describe('having a transaction that waits too long for a connection', () => {
    describe('when called', () => {
      let prismaClient: PrismaClient;
      let result: unknown;

      beforeAll(async () => {
        prismaClient = new PrismaClient({
          adapter: new PrismaPg({
            connectionString: parseEnvironment(processEnvironmentSchema, env)
              .databaseUrl,
            max: 1,
          }),
        });

        await prismaClient.$transaction(async (): Promise<void> => {
          try {
            await prismaClient.$transaction(
              async (): Promise<void> => undefined,
              { maxWait: MAXIMUM_WAIT_MS },
            );
          } catch (error: unknown) {
            result = isPrismaUnavailableError(error);
          }
        });
      });

      afterAll(async () => {
        await prismaClient.$disconnect();
      });

      it('should return true', () => {
        expect(result).toBe(true);
      });
    });
  });
});

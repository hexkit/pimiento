import { env } from 'node:process';

import { parseEnvironment } from '@pimiento/backend-env';
import { PrismaPg } from '@prisma/adapter-pg';

import { processEnvironmentSchema } from '../../../env/application/schemas/processEnvironmentSchema.js';
import { PrismaClient } from '../../../generated/prisma/client.js';

export function buildPrismaClientFixture(): PrismaClient {
  return new PrismaClient({
    adapter: new PrismaPg(
      parseEnvironment(processEnvironmentSchema, env).databaseUrl,
    ),
  });
}

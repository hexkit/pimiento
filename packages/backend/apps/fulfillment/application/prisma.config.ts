/// <reference types="node" />

import 'dotenv/config';

import path from 'node:path';

import { defineConfig, env, type PrismaConfig } from '@prisma/config';

function buildDatasource(): NonNullable<PrismaConfig['datasource']> {
  const datasource: NonNullable<PrismaConfig['datasource']> = {
    url: env('PIMIENTO_FULFULLMENT_DATABASE_URL'),
  };

  let shadowDatabaseConnectionString: string | undefined;

  try {
    shadowDatabaseConnectionString = env(
      'PIMIENTO_FULFULLMENT_SHADOW_DATABASE_URL',
    ) as string | undefined;
  } catch (_error: unknown) {
    shadowDatabaseConnectionString = undefined;
  }

  if (shadowDatabaseConnectionString !== undefined) {
    datasource.shadowDatabaseUrl = shadowDatabaseConnectionString;
  }

  return datasource;
}

export default defineConfig({
  datasource: buildDatasource(),
  migrations: {
    path: path.join('prisma', 'migrations'),
  },
  schema: path.join('prisma', 'schema.prisma'),
});

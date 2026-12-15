import {
  buildIntegerSchema,
  nonEmptyStringSchema,
  postgresUrlSchema,
} from '@pimiento/backend-env';
import { z } from 'zod';

import { type Environment } from '../models/Environment.js';

const MIN_GRPC_PORT: number = 0;
const MAX_GRPC_PORT: number = 65_535;

const processEnvironmentVariablesSchema = z.object({
  PIMIENTO_FULFULLMENT_DATABASE_URL: postgresUrlSchema,
  PIMIENTO_FULFULLMENT_GRPC_HOST: nonEmptyStringSchema,
  PIMIENTO_FULFULLMENT_GRPC_PORT: buildIntegerSchema(
    MIN_GRPC_PORT,
    MAX_GRPC_PORT,
  ),
});

export const processEnvironmentSchema: z.ZodType<Environment> =
  processEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<typeof processEnvironmentVariablesSchema>,
    ): Environment => ({
      databaseUrl: processEnvironment.PIMIENTO_FULFULLMENT_DATABASE_URL,
      grpcHost: processEnvironment.PIMIENTO_FULFULLMENT_GRPC_HOST,
      grpcPort: processEnvironment.PIMIENTO_FULFULLMENT_GRPC_PORT.toString(),
    }),
  );

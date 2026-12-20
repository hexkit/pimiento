import { postgresUrlSchema } from '@pimiento/backend-env';
import { z } from 'zod';

import { type Environment } from '../models/Environment.js';

const processEnvironmentVariablesSchema = z.object({
  PIMIENTO_FULFILLMENT_DATABASE_URL: postgresUrlSchema,
});

export const processEnvironmentSchema: z.ZodType<Environment> =
  processEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<typeof processEnvironmentVariablesSchema>,
    ): Environment => ({
      databaseUrl: processEnvironment.PIMIENTO_FULFILLMENT_DATABASE_URL,
    }),
  );

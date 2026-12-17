import {
  buildIntegerSchema,
  nonEmptyStringSchema,
} from '@pimiento/backend-env';
import { z } from 'zod';

import { type Environment } from '../models/Environment.js';

const MIN_PORT: number = 1;
const MAX_PORT: number = 65_535;

const processEnvironmentVariablesSchema = z.object({
  PIMIENTO_METRICS_HOST: nonEmptyStringSchema,
  PIMIENTO_METRICS_PORT: buildIntegerSchema(MIN_PORT, MAX_PORT),
});

export const processEnvironmentSchema: z.ZodType<Environment> =
  processEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<typeof processEnvironmentVariablesSchema>,
    ): Environment => ({
      host: processEnvironment.PIMIENTO_METRICS_HOST,
      port: processEnvironment.PIMIENTO_METRICS_PORT,
    }),
  );

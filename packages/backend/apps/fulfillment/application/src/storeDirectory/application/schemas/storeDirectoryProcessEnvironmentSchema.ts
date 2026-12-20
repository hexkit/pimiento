import { nonEmptyStringSchema } from '@pimiento/backend-env';
import { z } from 'zod';

import { type StoreDirectoryEnvironment } from '../models/StoreDirectoryEnvironment.js';

const storeDirectoryProcessEnvironmentVariablesSchema = z.object({
  PIMIENTO_FULFILLMENT_STORE_GRPC_ADDRESS: nonEmptyStringSchema,
});

export const storeDirectoryProcessEnvironmentSchema: z.ZodType<StoreDirectoryEnvironment> =
  storeDirectoryProcessEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<
        typeof storeDirectoryProcessEnvironmentVariablesSchema
      >,
    ): StoreDirectoryEnvironment => ({
      storeGrpcAddress:
        processEnvironment.PIMIENTO_FULFILLMENT_STORE_GRPC_ADDRESS,
    }),
  );

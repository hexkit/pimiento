import { nonEmptyStringSchema } from '@pimiento/backend-env';
import { z } from 'zod';

import { type FulfillmentDirectoryEnvironment } from '../models/FulfillmentDirectoryEnvironment.js';

const fulfillmentDirectoryProcessEnvironmentVariablesSchema = z.object({
  PIMIENTO_CART_FULFILLMENT_GRPC_ADDRESS: nonEmptyStringSchema,
});

export const fulfillmentDirectoryProcessEnvironmentSchema: z.ZodType<FulfillmentDirectoryEnvironment> =
  fulfillmentDirectoryProcessEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<
        typeof fulfillmentDirectoryProcessEnvironmentVariablesSchema
      >,
    ): FulfillmentDirectoryEnvironment => ({
      fulfillmentGrpcAddress:
        processEnvironment.PIMIENTO_CART_FULFILLMENT_GRPC_ADDRESS,
    }),
  );

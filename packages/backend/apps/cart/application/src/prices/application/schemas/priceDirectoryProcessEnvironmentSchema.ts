import { nonEmptyStringSchema } from '@pimiento/backend-env';
import { z } from 'zod';

import { type PriceDirectoryEnvironment } from '../models/PriceDirectoryEnvironment.js';

const priceDirectoryProcessEnvironmentVariablesSchema = z.object({
  PIMIENTO_CART_PRICE_GRPC_ADDRESS: nonEmptyStringSchema,
});

export const priceDirectoryProcessEnvironmentSchema: z.ZodType<PriceDirectoryEnvironment> =
  priceDirectoryProcessEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<
        typeof priceDirectoryProcessEnvironmentVariablesSchema
      >,
    ): PriceDirectoryEnvironment => ({
      priceGrpcAddress: processEnvironment.PIMIENTO_CART_PRICE_GRPC_ADDRESS,
    }),
  );

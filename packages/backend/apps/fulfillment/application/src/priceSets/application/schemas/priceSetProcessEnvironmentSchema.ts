import { nonEmptyStringSchema } from '@pimiento/backend-env';
import { z } from 'zod';

import { type PriceSetEnvironment } from '../models/PriceSetEnvironment.js';

const priceSetProcessEnvironmentVariablesSchema = z.object({
  PIMIENTO_FULFILLMENT_PRICE_GRPC_ADDRESS: nonEmptyStringSchema,
});

export const priceSetProcessEnvironmentSchema: z.ZodType<PriceSetEnvironment> =
  priceSetProcessEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<
        typeof priceSetProcessEnvironmentVariablesSchema
      >,
    ): PriceSetEnvironment => ({
      priceGrpcAddress:
        processEnvironment.PIMIENTO_FULFILLMENT_PRICE_GRPC_ADDRESS,
    }),
  );

import { nonEmptyStringSchema } from '@pimiento/backend-env';
import { z } from 'zod';

import { type ShippingProfileDirectoryEnvironment } from '../models/ShippingProfileDirectoryEnvironment.js';

const shippingProfileDirectoryProcessEnvironmentVariablesSchema = z.object({
  PIMIENTO_PRODUCT_FULFILLMENT_GRPC_ADDRESS: nonEmptyStringSchema,
});

export const shippingProfileDirectoryProcessEnvironmentSchema: z.ZodType<ShippingProfileDirectoryEnvironment> =
  shippingProfileDirectoryProcessEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<
        typeof shippingProfileDirectoryProcessEnvironmentVariablesSchema
      >,
    ): ShippingProfileDirectoryEnvironment => ({
      fulfillmentGrpcAddress:
        processEnvironment.PIMIENTO_PRODUCT_FULFILLMENT_GRPC_ADDRESS,
    }),
  );

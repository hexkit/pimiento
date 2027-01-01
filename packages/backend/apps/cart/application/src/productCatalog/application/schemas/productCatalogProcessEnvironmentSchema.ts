import { nonEmptyStringSchema } from '@pimiento/backend-env';
import { z } from 'zod';

import { type ProductCatalogEnvironment } from '../models/ProductCatalogEnvironment.js';

const productCatalogProcessEnvironmentVariablesSchema = z.object({
  PIMIENTO_CART_PRODUCT_GRPC_ADDRESS: nonEmptyStringSchema,
});

export const productCatalogProcessEnvironmentSchema: z.ZodType<ProductCatalogEnvironment> =
  productCatalogProcessEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<
        typeof productCatalogProcessEnvironmentVariablesSchema
      >,
    ): ProductCatalogEnvironment => ({
      productGrpcAddress: processEnvironment.PIMIENTO_CART_PRODUCT_GRPC_ADDRESS,
    }),
  );

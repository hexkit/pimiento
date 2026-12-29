import { nonEmptyStringSchema } from '@pimiento/backend-env';
import { z } from 'zod';

import { type TaxClassDirectoryEnvironment } from '../models/TaxClassDirectoryEnvironment.js';

const taxClassDirectoryProcessEnvironmentVariablesSchema = z.object({
  PIMIENTO_PRODUCT_TAX_GRPC_ADDRESS: nonEmptyStringSchema,
});

export const taxClassDirectoryProcessEnvironmentSchema: z.ZodType<TaxClassDirectoryEnvironment> =
  taxClassDirectoryProcessEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<
        typeof taxClassDirectoryProcessEnvironmentVariablesSchema
      >,
    ): TaxClassDirectoryEnvironment => ({
      taxGrpcAddress: processEnvironment.PIMIENTO_PRODUCT_TAX_GRPC_ADDRESS,
    }),
  );

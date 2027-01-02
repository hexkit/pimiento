import { nonEmptyStringSchema } from '@pimiento/backend-env';
import { z } from 'zod';

import { type TaxCalculationEnvironment } from '../models/TaxCalculationEnvironment.js';

const taxCalculationProcessEnvironmentVariablesSchema = z.object({
  PIMIENTO_CART_TAX_GRPC_ADDRESS: nonEmptyStringSchema,
});

export const taxCalculationProcessEnvironmentSchema: z.ZodType<TaxCalculationEnvironment> =
  taxCalculationProcessEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<
        typeof taxCalculationProcessEnvironmentVariablesSchema
      >,
    ): TaxCalculationEnvironment => ({
      taxGrpcAddress: processEnvironment.PIMIENTO_CART_TAX_GRPC_ADDRESS,
    }),
  );

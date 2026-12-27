import {
  buildIntegerSchema,
  nonEmptyStringSchema,
} from '@pimiento/backend-env';
import { z } from 'zod';

import { type TaxGrpcEnvironment } from '../models/TaxGrpcEnvironment.js';

const MIN_GRPC_PORT: number = 0;
const MAX_GRPC_PORT: number = 65_535;

const taxGrpcProcessEnvironmentVariablesSchema = z.object({
  PIMIENTO_TAX_GRPC_HOST: nonEmptyStringSchema,
  PIMIENTO_TAX_GRPC_PORT: buildIntegerSchema(MIN_GRPC_PORT, MAX_GRPC_PORT),
});

export const taxGrpcProcessEnvironmentSchema: z.ZodType<TaxGrpcEnvironment> =
  taxGrpcProcessEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<
        typeof taxGrpcProcessEnvironmentVariablesSchema
      >,
    ): TaxGrpcEnvironment => ({
      grpcHost: processEnvironment.PIMIENTO_TAX_GRPC_HOST,
      grpcPort: processEnvironment.PIMIENTO_TAX_GRPC_PORT.toString(),
    }),
  );

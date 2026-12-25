import {
  buildIntegerSchema,
  nonEmptyStringSchema,
} from '@pimiento/backend-env';
import { z } from 'zod';

import { type ProductGrpcEnvironment } from '../models/ProductGrpcEnvironment.js';

const MIN_GRPC_PORT: number = 0;
const MAX_GRPC_PORT: number = 65_535;

const productGrpcProcessEnvironmentVariablesSchema = z.object({
  PIMIENTO_PRODUCT_GRPC_HOST: nonEmptyStringSchema,
  PIMIENTO_PRODUCT_GRPC_PORT: buildIntegerSchema(MIN_GRPC_PORT, MAX_GRPC_PORT),
});

export const productGrpcProcessEnvironmentSchema: z.ZodType<ProductGrpcEnvironment> =
  productGrpcProcessEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<
        typeof productGrpcProcessEnvironmentVariablesSchema
      >,
    ): ProductGrpcEnvironment => ({
      grpcHost: processEnvironment.PIMIENTO_PRODUCT_GRPC_HOST,
      grpcPort: processEnvironment.PIMIENTO_PRODUCT_GRPC_PORT.toString(),
    }),
  );

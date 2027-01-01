import {
  buildIntegerSchema,
  nonEmptyStringSchema,
} from '@pimiento/backend-env';
import { z } from 'zod';

import { type CartGrpcEnvironment } from '../models/CartGrpcEnvironment.js';

const MIN_GRPC_PORT: number = 0;
const MAX_GRPC_PORT: number = 65_535;

const cartGrpcProcessEnvironmentVariablesSchema = z.object({
  PIMIENTO_CART_GRPC_HOST: nonEmptyStringSchema,
  PIMIENTO_CART_GRPC_PORT: buildIntegerSchema(MIN_GRPC_PORT, MAX_GRPC_PORT),
});

export const cartGrpcProcessEnvironmentSchema: z.ZodType<CartGrpcEnvironment> =
  cartGrpcProcessEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<
        typeof cartGrpcProcessEnvironmentVariablesSchema
      >,
    ): CartGrpcEnvironment => ({
      grpcHost: processEnvironment.PIMIENTO_CART_GRPC_HOST,
      grpcPort: processEnvironment.PIMIENTO_CART_GRPC_PORT.toString(),
    }),
  );

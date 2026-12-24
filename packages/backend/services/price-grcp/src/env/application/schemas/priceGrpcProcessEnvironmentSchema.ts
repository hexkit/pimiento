import {
  buildIntegerSchema,
  nonEmptyStringSchema,
} from '@pimiento/backend-env';
import { z } from 'zod';

import { type PriceGrpcEnvironment } from '../models/PriceGrpcEnvironment.js';

const MIN_GRPC_PORT: number = 0;
const MAX_GRPC_PORT: number = 65_535;

const priceGrpcProcessEnvironmentVariablesSchema = z.object({
  PIMIENTO_PRICE_GRPC_HOST: nonEmptyStringSchema,
  PIMIENTO_PRICE_GRPC_PORT: buildIntegerSchema(MIN_GRPC_PORT, MAX_GRPC_PORT),
});

export const priceGrpcProcessEnvironmentSchema: z.ZodType<PriceGrpcEnvironment> =
  priceGrpcProcessEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<
        typeof priceGrpcProcessEnvironmentVariablesSchema
      >,
    ): PriceGrpcEnvironment => ({
      grpcHost: processEnvironment.PIMIENTO_PRICE_GRPC_HOST,
      grpcPort: processEnvironment.PIMIENTO_PRICE_GRPC_PORT.toString(),
    }),
  );

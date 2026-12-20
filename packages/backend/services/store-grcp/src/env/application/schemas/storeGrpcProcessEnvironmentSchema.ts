import {
  buildIntegerSchema,
  nonEmptyStringSchema,
} from '@pimiento/backend-env';
import { z } from 'zod';

import { type StoreGrpcEnvironment } from '../models/StoreGrpcEnvironment.js';

const MIN_GRPC_PORT: number = 0;
const MAX_GRPC_PORT: number = 65_535;

const storeGrpcProcessEnvironmentVariablesSchema = z.object({
  PIMIENTO_STORE_GRPC_HOST: nonEmptyStringSchema,
  PIMIENTO_STORE_GRPC_PORT: buildIntegerSchema(MIN_GRPC_PORT, MAX_GRPC_PORT),
});

export const storeGrpcProcessEnvironmentSchema: z.ZodType<StoreGrpcEnvironment> =
  storeGrpcProcessEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<
        typeof storeGrpcProcessEnvironmentVariablesSchema
      >,
    ): StoreGrpcEnvironment => ({
      grpcHost: processEnvironment.PIMIENTO_STORE_GRPC_HOST,
      grpcPort: processEnvironment.PIMIENTO_STORE_GRPC_PORT.toString(),
    }),
  );

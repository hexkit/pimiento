import {
  buildIntegerSchema,
  nonEmptyStringSchema,
} from '@pimiento/backend-env';
import { z } from 'zod';

import { type FulfillmentGrpcEnvironment } from '../models/FulfillmentGrpcEnvironment.js';

const MIN_GRPC_PORT: number = 0;
const MAX_GRPC_PORT: number = 65_535;

const fulfillmentGrpcProcessEnvironmentVariablesSchema = z.object({
  PIMIENTO_FULFILLMENT_GRPC_HOST: nonEmptyStringSchema,
  PIMIENTO_FULFILLMENT_GRPC_PORT: buildIntegerSchema(
    MIN_GRPC_PORT,
    MAX_GRPC_PORT,
  ),
});

export const fulfillmentGrpcProcessEnvironmentSchema: z.ZodType<FulfillmentGrpcEnvironment> =
  fulfillmentGrpcProcessEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<
        typeof fulfillmentGrpcProcessEnvironmentVariablesSchema
      >,
    ): FulfillmentGrpcEnvironment => ({
      grpcHost: processEnvironment.PIMIENTO_FULFILLMENT_GRPC_HOST,
      grpcPort: processEnvironment.PIMIENTO_FULFILLMENT_GRPC_PORT.toString(),
    }),
  );

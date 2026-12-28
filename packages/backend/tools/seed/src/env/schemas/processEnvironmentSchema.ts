import { nonEmptyStringSchema } from '@pimiento/backend-env';
import { z } from 'zod';

import { type Environment } from '../models/Environment.js';

const HTTP_PROTOCOL_PATTERN: RegExp = /^https?$/;
const HTTP_URL_ERROR: string = 'expected an http or https URL';
const MAXIMUM_PASSWORD_CODE_POINTS: number = 128;
const MINIMUM_PASSWORD_CODE_POINTS: number = 8;
const USER_PASSWORD_ERROR: string = `expected ${MINIMUM_PASSWORD_CODE_POINTS.toString()} to ${MAXIMUM_PASSWORD_CODE_POINTS.toString()} characters, the length the auth service accepts`;

function hasAcceptedPasswordLength(password: string): boolean {
  const codePoints: number = Array.from(password.normalize('NFKC')).length;

  return (
    codePoints >= MINIMUM_PASSWORD_CODE_POINTS &&
    codePoints <= MAXIMUM_PASSWORD_CODE_POINTS
  );
}

const processEnvironmentVariablesSchema = z.object({
  PIMIENTO_SEED_AUTH_GRPC_ADDRESS: nonEmptyStringSchema,
  PIMIENTO_SEED_FULFILLMENT_GRPC_ADDRESS: nonEmptyStringSchema,
  PIMIENTO_SEED_MAILDEV_URL: z.url({
    error: HTTP_URL_ERROR,
    protocol: HTTP_PROTOCOL_PATTERN,
  }),
  PIMIENTO_SEED_PRICE_GRPC_ADDRESS: nonEmptyStringSchema,
  PIMIENTO_SEED_PRODUCT_GRPC_ADDRESS: nonEmptyStringSchema,
  PIMIENTO_SEED_STORE_GRPC_ADDRESS: nonEmptyStringSchema,
  PIMIENTO_SEED_TAX_GRPC_ADDRESS: nonEmptyStringSchema,
  PIMIENTO_SEED_USER_PASSWORD: z
    .string({ error: USER_PASSWORD_ERROR })
    .refine(hasAcceptedPasswordLength, { error: USER_PASSWORD_ERROR }),
});

export const processEnvironmentSchema: z.ZodType<Environment> =
  processEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<typeof processEnvironmentVariablesSchema>,
    ): Environment => ({
      authGrpcAddress: processEnvironment.PIMIENTO_SEED_AUTH_GRPC_ADDRESS,
      fulfillmentGrpcAddress:
        processEnvironment.PIMIENTO_SEED_FULFILLMENT_GRPC_ADDRESS,
      maildevUrl: processEnvironment.PIMIENTO_SEED_MAILDEV_URL,
      priceGrpcAddress: processEnvironment.PIMIENTO_SEED_PRICE_GRPC_ADDRESS,
      productGrpcAddress: processEnvironment.PIMIENTO_SEED_PRODUCT_GRPC_ADDRESS,
      storeGrpcAddress: processEnvironment.PIMIENTO_SEED_STORE_GRPC_ADDRESS,
      taxGrpcAddress: processEnvironment.PIMIENTO_SEED_TAX_GRPC_ADDRESS,
      userPassword: processEnvironment.PIMIENTO_SEED_USER_PASSWORD,
    }),
  );

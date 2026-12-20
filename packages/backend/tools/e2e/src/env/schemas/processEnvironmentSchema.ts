import { nonEmptyStringSchema } from '@pimiento/backend-env';
import { z } from 'zod';

import { type Environment } from '../models/Environment.js';

const HTTP_PROTOCOL_PATTERN: RegExp = /^https?$/;
const FORWARDING_SECRET_PATTERN: RegExp = /^[\x21-\x2b\x2d-\x7e]{32,}$/;

const HTTP_URL_ERROR: string = 'expected an http or https URL';
const FORWARDING_SECRET_ERROR: string =
  'expected at least 32 visible ASCII characters other than a comma, accepted by PIMIENTO_HTTP_FORWARDING_SECRETS';

function blankToUndefined(value: unknown): unknown {
  return typeof value === 'string' && value.trim() === '' ? undefined : value;
}

const httpUrlSchema: z.ZodURL = z.url({
  error: HTTP_URL_ERROR,
  protocol: HTTP_PROTOCOL_PATTERN,
});

const processEnvironmentVariablesSchema = z.object({
  PIMIENTO_E2E_AUTH_GRPC_ADDRESS: nonEmptyStringSchema,
  PIMIENTO_E2E_HTTP_API_URL: httpUrlSchema,
  PIMIENTO_E2E_HTTP_FORWARDING_SECRET: z.preprocess(
    blankToUndefined,
    z
      .string({ error: FORWARDING_SECRET_ERROR })
      .regex(FORWARDING_SECRET_PATTERN, { error: FORWARDING_SECRET_ERROR })
      .optional(),
  ),
  PIMIENTO_E2E_MAILDEV_URL: httpUrlSchema,
});

export const processEnvironmentSchema: z.ZodType<Environment> =
  processEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<typeof processEnvironmentVariablesSchema>,
    ): Environment => ({
      authGrpcAddress: processEnvironment.PIMIENTO_E2E_AUTH_GRPC_ADDRESS,
      forwardingSecret: processEnvironment.PIMIENTO_E2E_HTTP_FORWARDING_SECRET,
      httpApiUrl: processEnvironment.PIMIENTO_E2E_HTTP_API_URL,
      maildevUrl: processEnvironment.PIMIENTO_E2E_MAILDEV_URL,
    }),
  );

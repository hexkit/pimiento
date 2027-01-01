import {
  buildIntegerSchema,
  buildListSchema,
  nonEmptyStringSchema,
} from '@pimiento/backend-env';
import { z } from 'zod';

import { type HttpEnvironment } from '../models/HttpEnvironment.js';

const MIN_PORT: number = 1;
const MAX_PORT: number = 65_535;
const DEFAULT_TRUST_PROXY_HOPS: number = 0;
const MIN_TRUST_PROXY_HOPS: number = 0;
const MAX_TRUST_PROXY_HOPS: number = 10;
const MAX_FORWARDING_SECRETS: number = 2;
const FORWARDING_SECRET_PATTERN: RegExp = /^[\x21-\x7E]{32,}$/;
const HTTPS_PROTOCOL: string = 'https:';
const HTTP_PROTOCOL: string = 'http:';
const LOCAL_HTTP_HOSTNAMES: ReadonlySet<string> = new Set([
  '127.0.0.1',
  'localhost',
]);

function isAllowedOriginProtocol(origin: string): boolean {
  const url: URL = new URL(origin);

  return (
    url.protocol === HTTPS_PROTOCOL ||
    (url.protocol === HTTP_PROTOCOL && LOCAL_HTTP_HOSTNAMES.has(url.hostname))
  );
}

function isBareOrigin(origin: string): boolean {
  return new URL(origin).origin === origin;
}

function blankToUndefined(value: unknown): unknown {
  return typeof value === 'string' && value.trim() === '' ? undefined : value;
}

const allowedOriginSchema: z.ZodType<string, string> = z
  .url({ abort: true, error: 'it is not a URL' })
  .refine(isAllowedOriginProtocol, {
    abort: true,
    error: 'it is not https, or http on localhost or 127.0.0.1',
  })
  .refine(isBareOrigin, {
    error:
      'it is not a bare origin without path, query, fragment, user, or password',
  });

const forwardingSecretSchema: z.ZodType<string, string> = z
  .string()
  .regex(FORWARDING_SECRET_PATTERN, {
    error: 'expected at least 32 visible ASCII characters other than a comma',
  });

const httpProcessEnvironmentVariablesSchema = z.object({
  PIMIENTO_HTTP_ALLOWED_ORIGINS: buildListSchema(allowedOriginSchema),
  PIMIENTO_HTTP_AUTH_GRPC_ADDRESS: nonEmptyStringSchema,
  PIMIENTO_HTTP_CART_GRPC_ADDRESS: nonEmptyStringSchema,
  PIMIENTO_HTTP_FORWARDING_SECRETS: buildListSchema(
    forwardingSecretSchema,
  ).refine(
    (forwardingSecrets: string[]): boolean =>
      forwardingSecrets.length <= MAX_FORWARDING_SECRETS,
    {
      error: `expected at most ${MAX_FORWARDING_SECRETS.toString()} secrets`,
    },
  ),
  PIMIENTO_HTTP_FULFILLMENT_GRPC_ADDRESS: nonEmptyStringSchema,
  PIMIENTO_HTTP_HOST: nonEmptyStringSchema,
  PIMIENTO_HTTP_PORT: buildIntegerSchema(MIN_PORT, MAX_PORT),
  PIMIENTO_HTTP_PRICE_GRPC_ADDRESS: nonEmptyStringSchema,
  PIMIENTO_HTTP_PRODUCT_GRPC_ADDRESS: nonEmptyStringSchema,
  PIMIENTO_HTTP_STORE_GRPC_ADDRESS: nonEmptyStringSchema,
  PIMIENTO_HTTP_TAX_GRPC_ADDRESS: nonEmptyStringSchema,
  PIMIENTO_HTTP_TRUST_PROXY_HOPS: z.preprocess(
    blankToUndefined,
    buildIntegerSchema(MIN_TRUST_PROXY_HOPS, MAX_TRUST_PROXY_HOPS).default(
      DEFAULT_TRUST_PROXY_HOPS,
    ),
  ),
});

export const httpProcessEnvironmentSchema: z.ZodType<HttpEnvironment> =
  httpProcessEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<
        typeof httpProcessEnvironmentVariablesSchema
      >,
    ): HttpEnvironment => ({
      allowedOrigins: processEnvironment.PIMIENTO_HTTP_ALLOWED_ORIGINS,
      authGrpcAddress: processEnvironment.PIMIENTO_HTTP_AUTH_GRPC_ADDRESS,
      cartGrpcAddress: processEnvironment.PIMIENTO_HTTP_CART_GRPC_ADDRESS,
      forwardingSecrets: processEnvironment.PIMIENTO_HTTP_FORWARDING_SECRETS,
      fulfillmentGrpcAddress:
        processEnvironment.PIMIENTO_HTTP_FULFILLMENT_GRPC_ADDRESS,
      host: processEnvironment.PIMIENTO_HTTP_HOST,
      port: processEnvironment.PIMIENTO_HTTP_PORT,
      priceGrpcAddress: processEnvironment.PIMIENTO_HTTP_PRICE_GRPC_ADDRESS,
      productGrpcAddress: processEnvironment.PIMIENTO_HTTP_PRODUCT_GRPC_ADDRESS,
      storeGrpcAddress: processEnvironment.PIMIENTO_HTTP_STORE_GRPC_ADDRESS,
      taxGrpcAddress: processEnvironment.PIMIENTO_HTTP_TAX_GRPC_ADDRESS,
      trustProxyHops: processEnvironment.PIMIENTO_HTTP_TRUST_PROXY_HOPS,
    }),
  );

import {
  buildIntegerSchema,
  buildListSchema,
  nonEmptyStringSchema,
  postgresUrlSchema,
} from '@pimiento/backend-env';
import { z } from 'zod';

import { SelfServiceAttemptAction } from '../../../users/domain/models/SelfServiceAttemptAction.js';
import { OAuthIssuerService } from '../../../users/domain/services/OAuthIssuerService.js';
import { type Environment } from '../models/Environment.js';
import { type OAuthIssuerConfiguration } from '../models/OAuthIssuerConfiguration.js';

const MIN_GRPC_PORT: number = 0;
const MAX_GRPC_PORT: number = 65_535;
const MIN_ATTEMPT_LIMIT: number = 1;
const MAX_ATTEMPT_LIMIT: number = 1_000_000;
const ISSUER_CLIENT_ID_SEPARATOR: string = '|';
const PAGE_URL_ERROR: string =
  'expected an https URL, or an http URL on localhost or 127.0.0.1, with no query, fragment, or credentials';
const PAGE_URL_PROTOCOL_PATTERN: RegExp = /^https?$/;
const LOCAL_PROTOCOL: string = 'http:';
const LOCAL_HOSTNAMES: ReadonlySet<string> = new Set([
  '127.0.0.1',
  'localhost',
]);
const REDIS_URL_PROTOCOL_PATTERN: RegExp = /^rediss?$/;

const oauthIssuerService: OAuthIssuerService = new OAuthIssuerService();

function blankToUndefined(value: unknown): unknown {
  return typeof value === 'string' && value.trim() === '' ? undefined : value;
}

function isPageUrl(value: string): boolean {
  const url: URL = new URL(value);

  return (
    (url.protocol !== LOCAL_PROTOCOL || LOCAL_HOSTNAMES.has(url.hostname)) &&
    url.search === '' &&
    url.hash === '' &&
    url.username === '' &&
    url.password === ''
  );
}

function splitOAuthIssuerEntry(entry: string): OAuthIssuerConfiguration {
  const separatorIndex: number = entry.indexOf(ISSUER_CLIENT_ID_SEPARATOR);

  return {
    clientId: entry.slice(separatorIndex + 1).trim(),
    issuer: entry.slice(0, separatorIndex).trim(),
  };
}

function checkIssuersDoNotRepeat(
  payload: z.core.ParsePayload<OAuthIssuerConfiguration[]>,
): void {
  const issuerIndexes: Map<string, number> = new Map();

  payload.value.forEach(
    (configuration: OAuthIssuerConfiguration, index: number): void => {
      const previousIndex: number | undefined = issuerIndexes.get(
        configuration.issuer,
      );

      if (previousIndex === undefined) {
        issuerIndexes.set(configuration.issuer, index);

        return;
      }

      payload.issues.push({
        code: 'custom',
        input: configuration.issuer,
        message: `the issuer repeats entry ${(previousIndex + 1).toString()}`,
        path: [index],
      });
    },
  );
}

const pageUrlSchema: z.ZodType<string, string> = z
  .url({
    abort: true,
    error: PAGE_URL_ERROR,
    protocol: PAGE_URL_PROTOCOL_PATTERN,
  })
  .refine(isPageUrl, { error: PAGE_URL_ERROR });

const attemptLimitSchema: z.ZodType<number | undefined, unknown> = z.preprocess(
  blankToUndefined,
  buildIntegerSchema(MIN_ATTEMPT_LIMIT, MAX_ATTEMPT_LIMIT).optional(),
);

const redisUrlSchema: z.ZodType<string, string> = z.url({
  error: 'expected a redis or rediss URL',
  protocol: REDIS_URL_PROTOCOL_PATTERN,
});

const oauthIssuerSchema: z.ZodType<OAuthIssuerConfiguration, string> = z
  .string()
  .includes(ISSUER_CLIENT_ID_SEPARATOR, {
    abort: true,
    error: `expected "issuer${ISSUER_CLIENT_ID_SEPARATOR}clientId"`,
  })
  .transform(splitOAuthIssuerEntry)
  .pipe(
    z.object({
      clientId: z.string().min(1, { error: 'the client id is empty' }),
      issuer: z
        .string()
        .refine(
          (issuer: string): boolean => oauthIssuerService.isValidIssuer(issuer),
          {
            error:
              'the issuer is not an https URL with a host and without user, password, query, or fragment',
          },
        ),
    }),
  );

const processEnvironmentVariablesSchema = z.object({
  PIMIENTO_AUTH_DATABASE_URL: postgresUrlSchema,
  PIMIENTO_AUTH_EMAIL_VERIFICATION_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR:
    attemptLimitSchema,
  PIMIENTO_AUTH_EMAIL_VERIFICATION_REQUEST_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR:
    attemptLimitSchema,
  PIMIENTO_AUTH_EMAIL_VERIFICATION_REQUEST_ATTEMPTS_PER_EMAIL_PER_HOUR:
    attemptLimitSchema,
  PIMIENTO_AUTH_EMAIL_VERIFICATION_URL: pageUrlSchema,
  PIMIENTO_AUTH_GRPC_HOST: nonEmptyStringSchema,
  PIMIENTO_AUTH_GRPC_PORT: buildIntegerSchema(MIN_GRPC_PORT, MAX_GRPC_PORT),
  PIMIENTO_AUTH_OAUTH_ISSUERS: buildListSchema(oauthIssuerSchema).check(
    checkIssuersDoNotRepeat,
  ),
  PIMIENTO_AUTH_PASSWORD_RESET_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR:
    attemptLimitSchema,
  PIMIENTO_AUTH_PASSWORD_RESET_REQUEST_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR:
    attemptLimitSchema,
  PIMIENTO_AUTH_PASSWORD_RESET_REQUEST_ATTEMPTS_PER_EMAIL_PER_HOUR:
    attemptLimitSchema,
  PIMIENTO_AUTH_PASSWORD_RESET_URL: pageUrlSchema,
  PIMIENTO_AUTH_PASSWORD_SIGN_IN_ATTEMPTS_PER_EMAIL_PER_15_MINUTES:
    attemptLimitSchema,
  PIMIENTO_AUTH_REDIS_URL: redisUrlSchema,
  PIMIENTO_AUTH_SIGN_IN_ATTEMPTS_PER_CLIENT_ADDRESS_PER_15_MINUTES:
    attemptLimitSchema,
  PIMIENTO_AUTH_SIGN_UP_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR:
    attemptLimitSchema,
});

export const processEnvironmentSchema: z.ZodType<Environment> =
  processEnvironmentVariablesSchema.transform(
    (
      processEnvironment: z.output<typeof processEnvironmentVariablesSchema>,
    ): Environment => ({
      databaseUrl: processEnvironment.PIMIENTO_AUTH_DATABASE_URL,
      emailVerificationUrl:
        processEnvironment.PIMIENTO_AUTH_EMAIL_VERIFICATION_URL,
      grpcHost: processEnvironment.PIMIENTO_AUTH_GRPC_HOST,
      grpcPort: processEnvironment.PIMIENTO_AUTH_GRPC_PORT.toString(),
      oauthIssuers: processEnvironment.PIMIENTO_AUTH_OAUTH_ISSUERS,
      passwordResetUrl: processEnvironment.PIMIENTO_AUTH_PASSWORD_RESET_URL,
      redisUrl: processEnvironment.PIMIENTO_AUTH_REDIS_URL,
      selfServiceAttemptLimits: {
        [SelfServiceAttemptAction.emailVerificationByClientAddress]:
          processEnvironment.PIMIENTO_AUTH_EMAIL_VERIFICATION_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR,
        [SelfServiceAttemptAction.emailVerificationRequestByClientAddress]:
          processEnvironment.PIMIENTO_AUTH_EMAIL_VERIFICATION_REQUEST_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR,
        [SelfServiceAttemptAction.emailVerificationRequestByEmail]:
          processEnvironment.PIMIENTO_AUTH_EMAIL_VERIFICATION_REQUEST_ATTEMPTS_PER_EMAIL_PER_HOUR,
        [SelfServiceAttemptAction.passwordResetByClientAddress]:
          processEnvironment.PIMIENTO_AUTH_PASSWORD_RESET_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR,
        [SelfServiceAttemptAction.passwordResetRequestByClientAddress]:
          processEnvironment.PIMIENTO_AUTH_PASSWORD_RESET_REQUEST_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR,
        [SelfServiceAttemptAction.passwordResetRequestByEmail]:
          processEnvironment.PIMIENTO_AUTH_PASSWORD_RESET_REQUEST_ATTEMPTS_PER_EMAIL_PER_HOUR,
        [SelfServiceAttemptAction.passwordSignInByEmail]:
          processEnvironment.PIMIENTO_AUTH_PASSWORD_SIGN_IN_ATTEMPTS_PER_EMAIL_PER_15_MINUTES,
        [SelfServiceAttemptAction.signInByClientAddress]:
          processEnvironment.PIMIENTO_AUTH_SIGN_IN_ATTEMPTS_PER_CLIENT_ADDRESS_PER_15_MINUTES,
        [SelfServiceAttemptAction.signUpByClientAddress]:
          processEnvironment.PIMIENTO_AUTH_SIGN_UP_ATTEMPTS_PER_CLIENT_ADDRESS_PER_HOUR,
      },
    }),
  );

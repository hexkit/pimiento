import { beforeAll, describe, expect, it } from 'vitest';

import { type z } from 'zod';

import { EnvironmentFixtures } from '../fixtures/EnvironmentFixtures.js';
import { type Environment } from '../models/Environment.js';
import { processEnvironmentSchema } from './processEnvironmentSchema.js';

describe('the process environment schema', () => {
  describe('.safeParse', () => {
    describe('having a valid process environment', () => {
      describe('when called', () => {
        let result: z.ZodSafeParseResult<Environment>;

        beforeAll(() => {
          result = processEnvironmentSchema.safeParse({
            PIMIENTO_AUTH_DATABASE_URL: 'postgres://localhost:5432/auth',
            PIMIENTO_AUTH_EMAIL_VERIFICATION_URL:
              'http://localhost:5173/verify-email',
            PIMIENTO_AUTH_GRPC_HOST: '127.0.0.1',
            PIMIENTO_AUTH_GRPC_PORT: '50053',
            PIMIENTO_AUTH_OAUTH_ISSUERS:
              'https://accounts.google.com|our-client',
            PIMIENTO_AUTH_PASSWORD_RESET_URL:
              'http://localhost:5173/reset-password',
            PIMIENTO_AUTH_REDIS_URL: 'redis://localhost:6379',
          });
        });

        it('should return an Environment', () => {
          expect(result).toStrictEqual({
            data: EnvironmentFixtures.withOAuthIssuerGoogle,
            success: true,
          });
        });
      });
    });

    describe('having an empty process environment', () => {
      describe('when called', () => {
        let result: z.ZodSafeParseResult<Environment>;

        beforeAll(() => {
          result = processEnvironmentSchema.safeParse({});
        });

        it('should fail on every variable but the optional OAuth issuers', () => {
          expect(
            result.error?.issues.map(
              (issue: z.core.$ZodIssue): PropertyKey[] => issue.path,
            ),
          ).toStrictEqual([
            ['PIMIENTO_AUTH_DATABASE_URL'],
            ['PIMIENTO_AUTH_EMAIL_VERIFICATION_URL'],
            ['PIMIENTO_AUTH_GRPC_HOST'],
            ['PIMIENTO_AUTH_GRPC_PORT'],
            ['PIMIENTO_AUTH_PASSWORD_RESET_URL'],
            ['PIMIENTO_AUTH_REDIS_URL'],
          ]);
        });
      });
    });

    describe('having a process environment with an http Redis URL', () => {
      describe('when called', () => {
        let result: z.ZodSafeParseResult<Environment>;

        beforeAll(() => {
          result = processEnvironmentSchema.safeParse({
            PIMIENTO_AUTH_DATABASE_URL: 'postgres://localhost:5432/auth',
            PIMIENTO_AUTH_EMAIL_VERIFICATION_URL:
              'http://localhost:5173/verify-email',
            PIMIENTO_AUTH_GRPC_HOST: '127.0.0.1',
            PIMIENTO_AUTH_GRPC_PORT: '50053',
            PIMIENTO_AUTH_PASSWORD_RESET_URL:
              'http://localhost:5173/reset-password',
            PIMIENTO_AUTH_REDIS_URL: 'http://localhost:6379',
          });
        });

        it('should fail expecting a Redis URL', () => {
          expect(
            result.error?.issues.map(
              (issue: z.core.$ZodIssue): [PropertyKey[], string] => [
                issue.path,
                issue.message,
              ],
            ),
          ).toStrictEqual([
            [['PIMIENTO_AUTH_REDIS_URL'], 'expected a redis or rediss URL'],
          ]);
        });
      });
    });
  });
});

import { beforeAll, describe, expect, it } from 'vitest';

import { type z } from 'zod';

import { EnvironmentFixtures } from '../fixtures/EnvironmentFixtures.js';
import { ProcessEnvironmentFixtures } from '../fixtures/ProcessEnvironmentFixtures.js';
import { type Environment } from '../models/Environment.js';
import { processEnvironmentSchema } from './processEnvironmentSchema.js';

function mapIssues(
  result: z.ZodSafeParseResult<Environment>,
): [PropertyKey[], string][] | undefined {
  return result.error?.issues.map(
    (issue: z.core.$ZodIssue): [PropertyKey[], string] => [
      issue.path,
      issue.message,
    ],
  );
}

describe('the process environment schema', () => {
  describe('.safeParse', () => {
    describe('having a valid process environment', () => {
      describe('when called', () => {
        let result: z.ZodSafeParseResult<Environment>;

        beforeAll(() => {
          result = processEnvironmentSchema.safeParse(
            ProcessEnvironmentFixtures.withOAuthIssuerGoogle,
          );
        });

        it('should return an Environment', () => {
          expect(result).toStrictEqual({
            data: EnvironmentFixtures.withOAuthIssuerGoogle,
            success: true,
          });
        });
      });
    });

    describe.each<[string, string]>([
      ['the lowest gRPC port', '0'],
      ['the highest gRPC port', '65535'],
    ])(
      'having a process environment with %s',
      (_: string, grpcPortFixture: string) => {
        describe('when called', () => {
          let result: z.ZodSafeParseResult<Environment>;

          beforeAll(() => {
            result = processEnvironmentSchema.safeParse({
              ...ProcessEnvironmentFixtures.any,
              PIMIENTO_AUTH_GRPC_PORT: grpcPortFixture,
            });
          });

          it('should return an Environment with the gRPC port', () => {
            const expected: Environment = {
              ...EnvironmentFixtures.any,
              grpcPort: grpcPortFixture,
            };

            expect(result).toStrictEqual({ data: expected, success: true });
          });
        });
      },
    );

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

    describe.each<[string, Partial<Record<string, string>>, string, string]>([
      [
        'gRPC port 99999',
        { PIMIENTO_AUTH_GRPC_PORT: '99999' },
        'PIMIENTO_AUTH_GRPC_PORT',
        'expected an integer from 0 through 65535',
      ],
      [
        'a blank gRPC host',
        { PIMIENTO_AUTH_GRPC_HOST: '  ' },
        'PIMIENTO_AUTH_GRPC_HOST',
        'expected a non-empty value',
      ],
      [
        'a MySQL database URL',
        { PIMIENTO_AUTH_DATABASE_URL: 'mysql://localhost:3306/auth' },
        'PIMIENTO_AUTH_DATABASE_URL',
        'expected a postgres or postgresql URL',
      ],
      [
        'an http Redis URL',
        { PIMIENTO_AUTH_REDIS_URL: 'http://localhost:6379' },
        'PIMIENTO_AUTH_REDIS_URL',
        'expected a redis or rediss URL',
      ],
    ])(
      'having a process environment with %s',
      (
        _: string,
        overridesFixture: Partial<Record<string, string>>,
        expectedVariable: string,
        expectedMessage: string,
      ) => {
        describe('when called', () => {
          let result: z.ZodSafeParseResult<Environment>;

          beforeAll(() => {
            result = processEnvironmentSchema.safeParse({
              ...ProcessEnvironmentFixtures.any,
              ...overridesFixture,
            });
          });

          it('should fail on that variable', () => {
            expect(mapIssues(result)).toStrictEqual([
              [[expectedVariable], expectedMessage],
            ]);
          });
        });
      },
    );
  });
});

import { beforeAll, describe, expect, it } from 'vitest';

import { type z } from 'zod';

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
            ProcessEnvironmentFixtures.any,
          );
        });

        it('should return an Environment', () => {
          const expected: Environment = {
            databaseUrl: 'postgres://localhost:5432/fulfillment',
            grpcHost: '127.0.0.1',
            grpcPort: '50051',
          };

          expect(result).toStrictEqual({ data: expected, success: true });
        });
      });
    });

    describe('having an empty process environment', () => {
      describe('when called', () => {
        let result: z.ZodSafeParseResult<Environment>;

        beforeAll(() => {
          result = processEnvironmentSchema.safeParse({});
        });

        it('should fail on every variable', () => {
          expect(
            result.error?.issues.map(
              (issue: z.core.$ZodIssue): PropertyKey[] => issue.path,
            ),
          ).toStrictEqual([
            ['PIMIENTO_FULFULLMENT_DATABASE_URL'],
            ['PIMIENTO_FULFULLMENT_GRPC_HOST'],
            ['PIMIENTO_FULFULLMENT_GRPC_PORT'],
          ]);
        });
      });
    });

    describe('having a process environment with a MySQL database URL', () => {
      describe('when called', () => {
        let result: z.ZodSafeParseResult<Environment>;

        beforeAll(() => {
          result = processEnvironmentSchema.safeParse({
            ...ProcessEnvironmentFixtures.any,
            PIMIENTO_FULFULLMENT_DATABASE_URL:
              'mysql://localhost:3306/fulfillment',
          });
        });

        it('should fail on the database URL', () => {
          expect(mapIssues(result)).toStrictEqual([
            [
              ['PIMIENTO_FULFULLMENT_DATABASE_URL'],
              'expected a postgres or postgresql URL',
            ],
          ]);
        });
      });
    });

    describe('having a process environment with a blank gRPC host', () => {
      describe('when called', () => {
        let result: z.ZodSafeParseResult<Environment>;

        beforeAll(() => {
          result = processEnvironmentSchema.safeParse({
            ...ProcessEnvironmentFixtures.any,
            PIMIENTO_FULFULLMENT_GRPC_HOST: '  ',
          });
        });

        it('should fail on the gRPC host', () => {
          expect(mapIssues(result)).toStrictEqual([
            [['PIMIENTO_FULFULLMENT_GRPC_HOST'], 'expected a non-empty value'],
          ]);
        });
      });
    });
  });
});

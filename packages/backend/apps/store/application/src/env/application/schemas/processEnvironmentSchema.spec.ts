import { beforeAll, describe, expect, it } from 'vitest';

import { type z } from 'zod';

import { type Environment } from '../models/Environment.js';
import { processEnvironmentSchema } from './processEnvironmentSchema.js';

describe('the process environment schema', () => {
  describe('.safeParse', () => {
    describe('having a valid process environment', () => {
      describe('when called', () => {
        let result: z.ZodSafeParseResult<Environment>;

        beforeAll(() => {
          result = processEnvironmentSchema.safeParse({
            PIMIENTO_STORE_DATABASE_URL: 'postgres://localhost:5432/store',
            PIMIENTO_STORE_GRPC_HOST: '127.0.0.1',
            PIMIENTO_STORE_GRPC_PORT: '50054',
          });
        });

        it('should return an Environment', () => {
          const expected: Environment = {
            databaseUrl: 'postgres://localhost:5432/store',
            grpcHost: '127.0.0.1',
            grpcPort: '50054',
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
            ['PIMIENTO_STORE_DATABASE_URL'],
            ['PIMIENTO_STORE_GRPC_HOST'],
            ['PIMIENTO_STORE_GRPC_PORT'],
          ]);
        });
      });
    });
  });
});

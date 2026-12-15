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
            PIMIENTO_FULFULLMENT_DATABASE_URL:
              'postgres://localhost:5432/fulfillment',
            PIMIENTO_FULFULLMENT_GRPC_HOST: '127.0.0.1',
            PIMIENTO_FULFULLMENT_GRPC_PORT: '50051',
          });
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
  });
});

import { beforeAll, describe, expect, it } from 'vitest';

import { type z } from 'zod';

import { HttpEnvironmentFixtures } from '../fixtures/HttpEnvironmentFixtures.js';
import { type HttpEnvironment } from '../models/HttpEnvironment.js';
import { httpProcessEnvironmentSchema } from './httpProcessEnvironmentSchema.js';

describe('the HTTP process environment schema', () => {
  describe('.safeParse', () => {
    describe('having a process environment with only the required variables', () => {
      describe('when called', () => {
        let result: z.ZodSafeParseResult<HttpEnvironment>;

        beforeAll(() => {
          result = httpProcessEnvironmentSchema.safeParse({
            PIMIENTO_HTTP_AUTH_GRPC_ADDRESS: '127.0.0.1:50053',
            PIMIENTO_HTTP_CART_GRPC_ADDRESS: '127.0.0.1:50057',
            PIMIENTO_HTTP_FULFILLMENT_GRPC_ADDRESS: '127.0.0.1:50051',
            PIMIENTO_HTTP_HOST: '127.0.0.1',
            PIMIENTO_HTTP_PORT: '20021',
            PIMIENTO_HTTP_PRICE_GRPC_ADDRESS: '127.0.0.1:50052',
            PIMIENTO_HTTP_PRODUCT_GRPC_ADDRESS: '127.0.0.1:50055',
            PIMIENTO_HTTP_STORE_GRPC_ADDRESS: '127.0.0.1:50054',
            PIMIENTO_HTTP_TAX_GRPC_ADDRESS: '127.0.0.1:50056',
          });
        });

        it('should return an HttpEnvironment with defaults', () => {
          expect(result).toStrictEqual({
            data: HttpEnvironmentFixtures.any,
            success: true,
          });
        });
      });
    });

    describe.each<[string, string]>([
      ['empty trusted proxy hops', ''],
      ['whitespace-only trusted proxy hops', '  '],
    ])('having %s', (_: string, trustProxyHopsFixture: string) => {
      describe('when called', () => {
        let result: z.ZodSafeParseResult<HttpEnvironment>;

        beforeAll(() => {
          result = httpProcessEnvironmentSchema.safeParse({
            PIMIENTO_HTTP_AUTH_GRPC_ADDRESS: '127.0.0.1:50053',
            PIMIENTO_HTTP_CART_GRPC_ADDRESS: '127.0.0.1:50057',
            PIMIENTO_HTTP_FULFILLMENT_GRPC_ADDRESS: '127.0.0.1:50051',
            PIMIENTO_HTTP_HOST: '127.0.0.1',
            PIMIENTO_HTTP_PORT: '20021',
            PIMIENTO_HTTP_PRICE_GRPC_ADDRESS: '127.0.0.1:50052',
            PIMIENTO_HTTP_PRODUCT_GRPC_ADDRESS: '127.0.0.1:50055',
            PIMIENTO_HTTP_STORE_GRPC_ADDRESS: '127.0.0.1:50054',
            PIMIENTO_HTTP_TAX_GRPC_ADDRESS: '127.0.0.1:50056',
            PIMIENTO_HTTP_TRUST_PROXY_HOPS: trustProxyHopsFixture,
          });
        });

        it('should return an HttpEnvironment with no trusted proxy hops', () => {
          const expected: HttpEnvironment = {
            ...HttpEnvironmentFixtures.any,
            trustProxyHops: 0,
          };

          expect(result).toStrictEqual({ data: expected, success: true });
        });
      });
    });

    describe('having an empty process environment', () => {
      describe('when called', () => {
        let result: z.ZodSafeParseResult<HttpEnvironment>;

        beforeAll(() => {
          result = httpProcessEnvironmentSchema.safeParse({});
        });

        it('should fail on every required variable', () => {
          expect(
            result.error?.issues.map(
              (issue: z.core.$ZodIssue): PropertyKey[] => issue.path,
            ),
          ).toStrictEqual([
            ['PIMIENTO_HTTP_AUTH_GRPC_ADDRESS'],
            ['PIMIENTO_HTTP_CART_GRPC_ADDRESS'],
            ['PIMIENTO_HTTP_FULFILLMENT_GRPC_ADDRESS'],
            ['PIMIENTO_HTTP_HOST'],
            ['PIMIENTO_HTTP_PORT'],
            ['PIMIENTO_HTTP_PRICE_GRPC_ADDRESS'],
            ['PIMIENTO_HTTP_PRODUCT_GRPC_ADDRESS'],
            ['PIMIENTO_HTTP_STORE_GRPC_ADDRESS'],
            ['PIMIENTO_HTTP_TAX_GRPC_ADDRESS'],
          ]);
        });
      });
    });
  });
});

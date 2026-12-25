import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductStatus as HttpProductStatus } from '@pimiento/backend-http';
import { ProductStatus } from '@pimiento/backend-product-grpc';

import { buildGrpcProductStatus } from './buildGrpcProductStatus.js';

describe(buildGrpcProductStatus, () => {
  describe.each<[HttpProductStatus, ProductStatus]>([
    ['draft', ProductStatus.PRODUCT_STATUS_DRAFT],
    ['proposed', ProductStatus.PRODUCT_STATUS_PROPOSED],
    ['published', ProductStatus.PRODUCT_STATUS_PUBLISHED],
    ['rejected', ProductStatus.PRODUCT_STATUS_REJECTED],
  ])(
    'having %s',
    (statusFixture: HttpProductStatus, expected: ProductStatus) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildGrpcProductStatus(statusFixture);
        });

        it(`should return ${expected}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

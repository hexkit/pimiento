import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductStatus as HttpProductStatus } from '@pimiento/backend-http';
import { ProductStatus } from '@pimiento/backend-product-grpc';

import { buildHttpProductStatus } from './buildHttpProductStatus.js';

describe(buildHttpProductStatus, () => {
  describe.each<[ProductStatus, HttpProductStatus]>([
    [ProductStatus.PRODUCT_STATUS_DRAFT, 'draft'],
    [ProductStatus.PRODUCT_STATUS_PROPOSED, 'proposed'],
    [ProductStatus.PRODUCT_STATUS_PUBLISHED, 'published'],
    [ProductStatus.PRODUCT_STATUS_REJECTED, 'rejected'],
  ])(
    'having %s',
    (statusFixture: ProductStatus, expected: HttpProductStatus) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildHttpProductStatus(statusFixture);
        });

        it(`should return ${expected}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );

  describe.each<[ProductStatus]>([
    [ProductStatus.PRODUCT_STATUS_UNSPECIFIED],
    [ProductStatus.UNRECOGNIZED],
  ])('having %s', (statusFixture: ProductStatus) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpProductStatus(statusFixture);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error(
            `The product service answered with the product status ${statusFixture}`,
          ),
        );
      });
    });
  });
});

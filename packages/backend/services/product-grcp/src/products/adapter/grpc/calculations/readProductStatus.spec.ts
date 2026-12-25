import { beforeAll, describe, expect, it } from 'vitest';

import { ProductStatus } from '@pimiento/backend-product-application';
import { ProductStatus as ProductStatusMessage } from '@pimiento/backend-product-grpc';

import { readProductStatus } from './readProductStatus.js';

describe(readProductStatus, () => {
  describe.each<[string, ProductStatusMessage, ProductStatus | undefined]>([
    [
      'an unspecified status',
      ProductStatusMessage.PRODUCT_STATUS_UNSPECIFIED,
      undefined,
    ],
    ['an unrecognized status', ProductStatusMessage.UNRECOGNIZED, undefined],
    [
      'a draft status',
      ProductStatusMessage.PRODUCT_STATUS_DRAFT,
      ProductStatus.draft,
    ],
    [
      'a proposed status',
      ProductStatusMessage.PRODUCT_STATUS_PROPOSED,
      ProductStatus.proposed,
    ],
    [
      'a published status',
      ProductStatusMessage.PRODUCT_STATUS_PUBLISHED,
      ProductStatus.published,
    ],
    [
      'a rejected status',
      ProductStatusMessage.PRODUCT_STATUS_REJECTED,
      ProductStatus.rejected,
    ],
  ])(
    'having %s',
    (
      _: string,
      messageFixture: ProductStatusMessage,
      expected: ProductStatus | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readProductStatus(messageFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

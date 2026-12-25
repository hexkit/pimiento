import { beforeAll, describe, expect, it } from 'vitest';

import { ProductVariantFixtures } from '../../application/fixtures/ProductVariantFixtures.js';
import { type ProductVariantFields } from '../models/ProductVariantFields.js';
import { areValidProductVariantFields } from './areValidProductVariantFields.js';

describe(areValidProductVariantFields, () => {
  describe.each<[string, ProductVariantFields, boolean]>([
    ['every field', ProductVariantFixtures.any, true],
    [
      'required fields only',
      ProductVariantFixtures.withRequiredFieldsOnly,
      true,
    ],
    [
      'an invalid barcode',
      { ...ProductVariantFixtures.any, barcode: '' },
      false,
    ],
    [
      'an invalid ean',
      { ...ProductVariantFixtures.any, ean: 'a'.repeat(129) },
      false,
    ],
    [
      'an invalid imageIds',
      { ...ProductVariantFixtures.any, imageIds: ['a', 'a'] },
      false,
    ],
    ['an invalid rank', { ...ProductVariantFixtures.any, rank: -1 }, false],
    ['an invalid sku', { ...ProductVariantFixtures.any, sku: '' }, false],
    [
      'an invalid thumbnail',
      { ...ProductVariantFixtures.any, thumbnail: 'a.png' },
      false,
    ],
    ['an invalid title', { ...ProductVariantFixtures.any, title: '' }, false],
    ['an invalid upc', { ...ProductVariantFixtures.any, upc: '' }, false],
    ['an invalid weight', { ...ProductVariantFixtures.any, weight: -1 }, false],
  ])(
    'having %s',
    (_: string, fieldsFixture: ProductVariantFields, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = areValidProductVariantFields(fieldsFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

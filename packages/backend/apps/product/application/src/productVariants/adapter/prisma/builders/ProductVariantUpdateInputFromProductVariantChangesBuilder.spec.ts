import { beforeAll, describe, expect, it } from 'vitest';

import { ProductVariantFixtures } from '../../../application/fixtures/ProductVariantFixtures.js';
import { UpdateProductVariantCommandFixtures } from '../../../application/fixtures/UpdateProductVariantCommandFixtures.js';
import { type ProductVariantChanges } from '../../../application/models/ProductVariantChanges.js';
import { ProductVariantUpdateInputFromProductVariantChangesBuilder } from './ProductVariantUpdateInputFromProductVariantChangesBuilder.js';

describe(ProductVariantUpdateInputFromProductVariantChangesBuilder, () => {
  let builder: ProductVariantUpdateInputFromProductVariantChangesBuilder;

  beforeAll(() => {
    builder = new ProductVariantUpdateInputFromProductVariantChangesBuilder();
  });

  describe('.build', () => {
    describe.each<[string, ProductVariantChanges, object]>([
      [
        'no changes',
        {
          ...UpdateProductVariantCommandFixtures.withNoChanges,
          optionValues: undefined,
        },
        { updated_at: expect.any(Date) },
      ],
      [
        'option values',
        {
          ...UpdateProductVariantCommandFixtures.withNoChanges,
          optionValues: [
            { optionId: 'a', valueId: '2' },
            { optionId: 'b', valueId: '1' },
          ],
        },
        { options_key: '1,2', updated_at: expect.any(Date) },
      ],
      [
        'every field',
        {
          ...UpdateProductVariantCommandFixtures.withNoChanges,
          barcode: ProductVariantFixtures.any.barcode,
          ean: ProductVariantFixtures.any.ean,
          height: ProductVariantFixtures.any.height,
          hsCode: ProductVariantFixtures.any.hsCode,
          length: ProductVariantFixtures.any.length,
          material: ProductVariantFixtures.any.material,
          midCode: ProductVariantFixtures.any.midCode,
          optionValues: undefined,
          originCountry: ProductVariantFixtures.any.originCountry,
          rank: ProductVariantFixtures.any.rank,
          sku: ProductVariantFixtures.any.sku,
          thumbnail: ProductVariantFixtures.any.thumbnail,
          title: ProductVariantFixtures.any.title,
          upc: ProductVariantFixtures.any.upc,
          weight: ProductVariantFixtures.any.weight,
          width: ProductVariantFixtures.any.width,
        },
        {
          barcode: ProductVariantFixtures.any.barcode,
          ean: ProductVariantFixtures.any.ean,
          height: ProductVariantFixtures.any.height,
          hs_code: ProductVariantFixtures.any.hsCode,
          length: ProductVariantFixtures.any.length,
          material: ProductVariantFixtures.any.material,
          mid_code: ProductVariantFixtures.any.midCode,
          origin_country: ProductVariantFixtures.any.originCountry,
          rank: ProductVariantFixtures.any.rank,
          sku: ProductVariantFixtures.any.sku,
          thumbnail: ProductVariantFixtures.any.thumbnail,
          title: ProductVariantFixtures.any.title,
          upc: ProductVariantFixtures.any.upc,
          updated_at: expect.any(Date),
          weight: ProductVariantFixtures.any.weight,
          width: ProductVariantFixtures.any.width,
        },
      ],
    ])(
      'having %s',
      (_: string, changesFixture: ProductVariantChanges, expected: object) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = builder.build(changesFixture);
          });

          it('should return the expected value', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});

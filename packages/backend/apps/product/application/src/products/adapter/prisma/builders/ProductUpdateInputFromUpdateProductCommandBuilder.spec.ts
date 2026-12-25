import { beforeAll, describe, expect, it } from 'vitest';

import { ProductFixtures } from '../../../application/fixtures/ProductFixtures.js';
import { UpdateProductCommandFixtures } from '../../../application/fixtures/UpdateProductCommandFixtures.js';
import { type UpdateProductCommand } from '../../../application/models/UpdateProductCommand.js';
import { ProductUpdateInputFromUpdateProductCommandBuilder } from './ProductUpdateInputFromUpdateProductCommandBuilder.js';

describe(ProductUpdateInputFromUpdateProductCommandBuilder, () => {
  let builder: ProductUpdateInputFromUpdateProductCommandBuilder;

  beforeAll(() => {
    builder = new ProductUpdateInputFromUpdateProductCommandBuilder();
  });

  describe('.build', () => {
    describe.each<[string, UpdateProductCommand, object]>([
      [
        'no changes',
        UpdateProductCommandFixtures.withNoChanges,
        { updated_at: expect.any(Date) },
      ],
      [
        'a set field and a cleared field',
        {
          ...UpdateProductCommandFixtures.withNoChanges,
          title: 'New',
          typeId: null,
        },
        { title: 'New', type_id: null, updated_at: expect.any(Date) },
      ],
      [
        'every field',
        {
          ...UpdateProductCommandFixtures.withNoChanges,
          description: ProductFixtures.any.description,
          handle: ProductFixtures.any.handle,
          height: ProductFixtures.any.height,
          hsCode: ProductFixtures.any.hsCode,
          length: ProductFixtures.any.length,
          material: ProductFixtures.any.material,
          midCode: ProductFixtures.any.midCode,
          originCountry: ProductFixtures.any.originCountry,
          shippingProfileId: ProductFixtures.any.shippingProfileId,
          status: ProductFixtures.any.status,
          subtitle: ProductFixtures.any.subtitle,
          thumbnail: ProductFixtures.any.thumbnail,
          title: ProductFixtures.any.title,
          typeId: ProductFixtures.any.typeId,
          weight: ProductFixtures.any.weight,
          width: ProductFixtures.any.width,
        },
        {
          description: ProductFixtures.any.description,
          handle: ProductFixtures.any.handle,
          height: ProductFixtures.any.height,
          hs_code: ProductFixtures.any.hsCode,
          length: ProductFixtures.any.length,
          material: ProductFixtures.any.material,
          mid_code: ProductFixtures.any.midCode,
          origin_country: ProductFixtures.any.originCountry,
          shipping_profile_id: ProductFixtures.any.shippingProfileId,
          status: ProductFixtures.any.status,
          subtitle: ProductFixtures.any.subtitle,
          thumbnail: ProductFixtures.any.thumbnail,
          title: ProductFixtures.any.title,
          type_id: ProductFixtures.any.typeId,
          updated_at: expect.any(Date),
          weight: ProductFixtures.any.weight,
          width: ProductFixtures.any.width,
        },
      ],
    ])(
      'having %s',
      (_: string, commandFixture: UpdateProductCommand, expected: object) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = builder.build(commandFixture);
          });

          it('should return the expected value', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});

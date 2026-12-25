import { beforeAll, describe, expect, it } from 'vitest';

import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.js';
import { SeedProductFixtures } from '../fixtures/SeedProductFixtures.js';
import { buildProduct } from './buildProduct.js';

describe(buildProduct, () => {
  describe('having a product with a shared and an exclusive option', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildProduct(SeedProductFixtures.any, {
          categoryIdByHandle: new Map([['backpacks', 'category-id']]),
          sharedOptionByTitle: new Map([
            ['Color', ProductOptionFixtures.withTitleColor],
          ]),
          shippingProfileIdByName: new Map([['Bulky goods', 'profile-id']]),
          tagIdByValue: new Map([['recycled', 'tag-id']]),
          typeIdByValue: new Map([['Equipment', 'type-id']]),
        });
      });

      it('should return the product with its references resolved', () => {
        expect(result).toStrictEqual({
          categoryIds: ['category-id'],
          description: 'A roll-top pack.',
          handle: 'switchback-pack',
          imageUrls: [
            'https://picsum.photos/seed/switchback-pack-front/800/800',
            'https://picsum.photos/seed/switchback-pack-back/800/800',
          ],
          material: 'Polyester',
          options: [
            {
              selection: {
                $case: 'existing',
                existing: {
                  optionId: 'color-option-id',
                  valueIds: ['forest-id', 'navy-id'],
                },
              },
            },
            {
              selection: {
                $case: 'exclusive',
                exclusive: { title: 'Volume', values: ['32 L', '45 L'] },
              },
            },
          ],
          originCountry: 'PT',
          shippingProfileId: 'profile-id',
          status: SeedProductFixtures.any.status,
          subtitle: 'For long weekends',
          tagIds: ['tag-id'],
          thumbnail: 'https://picsum.photos/seed/switchback-pack-front/800/800',
          title: 'Switchback Pack',
          typeId: 'type-id',
          weight: 1_250,
        });
      });
    });
  });
});

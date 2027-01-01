import { beforeAll, describe, expect, it } from 'vitest';

import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.ts';
import { listShownImageUrls } from './listShownImageUrls.ts';

describe(listShownImageUrls, () => {
  describe.each<
    [
      string,
      Parameters<typeof listShownImageUrls>,
      ReturnType<typeof listShownImageUrls>,
    ]
  >([
    [
      'no variant',
      [PublishedProductFixtures.any, undefined],
      ['https://cdn.example.com/front.png', 'https://cdn.example.com/back.png'],
    ],
    [
      'a variant with an image',
      [
        PublishedProductFixtures.any,
        PublishedProductFixtures.blueMediumVariant,
      ],
      ['https://cdn.example.com/back.png', 'https://cdn.example.com/front.png'],
    ],
    [
      'a variant with a thumbnail and no images',
      [
        PublishedProductFixtures.any,
        {
          ...PublishedProductFixtures.blueLargeVariant,
          thumbnail: 'https://cdn.example.com/variant.png',
        },
      ],
      [
        'https://cdn.example.com/variant.png',
        'https://cdn.example.com/front.png',
        'https://cdn.example.com/back.png',
      ],
    ],
    [
      'a variant without images or a thumbnail',
      [PublishedProductFixtures.any, PublishedProductFixtures.blueLargeVariant],
      ['https://cdn.example.com/front.png', 'https://cdn.example.com/back.png'],
    ],
    [
      'a product with a thumbnail and no images',
      [{ ...PublishedProductFixtures.any, images: [] }, undefined],
      ['https://cdn.example.com/thumbnail.png'],
    ],
    [
      'a product without images or a thumbnail',
      [PublishedProductFixtures.withRequiredFieldsOnly, undefined],
      [],
    ],
  ])(
    'having %s',
    (
      _: string,
      argumentsFixture: Parameters<typeof listShownImageUrls>,
      expectedResult: ReturnType<typeof listShownImageUrls>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = listShownImageUrls(...argumentsFixture);
        });

        it('should return the images of the variant first', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});

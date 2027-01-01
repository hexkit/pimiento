import { beforeAll, describe, expect, it } from 'vitest';

import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.ts';
import { findVariantByValues } from './findVariantByValues.ts';

describe(findVariantByValues, () => {
  describe.each<
    [
      string,
      Parameters<typeof findVariantByValues>,
      ReturnType<typeof findVariantByValues>,
    ]
  >([
    [
      'a value of each option, and a variant with them',
      [
        [
          PublishedProductFixtures.sizeOption,
          PublishedProductFixtures.colorOption,
        ],
        PublishedProductFixtures.anyVariants,
        {
          ['70000000-0000-4000-8000-000000000001']:
            '71000000-0000-4000-8000-000000000002',
          ['70000000-0000-4000-8000-000000000002']:
            '71000000-0000-4000-8000-000000000012',
        },
      ],
      PublishedProductFixtures.blueLargeVariant,
    ],
    [
      'a value of each option, and no variant with them',
      [
        [
          PublishedProductFixtures.sizeOption,
          PublishedProductFixtures.colorOption,
        ],
        PublishedProductFixtures.anyVariants,
        {
          ['70000000-0000-4000-8000-000000000001']:
            '71000000-0000-4000-8000-000000000002',
          ['70000000-0000-4000-8000-000000000002']:
            '71000000-0000-4000-8000-000000000011',
        },
      ],
      undefined,
    ],
    [
      'an option without a chosen value',
      [
        [
          PublishedProductFixtures.sizeOption,
          PublishedProductFixtures.colorOption,
        ],
        PublishedProductFixtures.anyVariants,
        {
          ['70000000-0000-4000-8000-000000000001']:
            '71000000-0000-4000-8000-000000000002',
        },
      ],
      undefined,
    ],
  ])(
    'having %s',
    (
      _: string,
      argumentsFixture: Parameters<typeof findVariantByValues>,
      expectedResult: ReturnType<typeof findVariantByValues>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findVariantByValues(...argumentsFixture);
        });

        it('should return the variant that has every chosen value, or else undefined', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});

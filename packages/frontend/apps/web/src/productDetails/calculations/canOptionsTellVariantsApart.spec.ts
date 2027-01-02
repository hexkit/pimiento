import { beforeAll, describe, expect, it } from 'vitest';

import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.ts';
import { canOptionsTellVariantsApart } from './canOptionsTellVariantsApart.ts';

describe(canOptionsTellVariantsApart, () => {
  describe.each<
    [
      string,
      Parameters<typeof canOptionsTellVariantsApart>,
      ReturnType<typeof canOptionsTellVariantsApart>,
    ]
  >([
    [
      'variants with a combination of their own',
      [
        [
          PublishedProductFixtures.sizeOption,
          PublishedProductFixtures.colorOption,
        ],
        PublishedProductFixtures.anyVariants,
      ],
      true,
    ],
    ['no options', [[], PublishedProductFixtures.anyVariants], false],
    [
      'a variant without a value of an option',
      [
        [
          PublishedProductFixtures.sizeOption,
          PublishedProductFixtures.colorOption,
        ],
        [
          PublishedProductFixtures.redMediumVariant,
          {
            ...PublishedProductFixtures.blueLargeVariant,
            optionValueIds: ['71000000-0000-4000-8000-000000000002'],
          },
        ],
      ],
      false,
    ],
    [
      'two variants with the same combination',
      [
        [PublishedProductFixtures.sizeOption],
        [
          PublishedProductFixtures.redMediumVariant,
          PublishedProductFixtures.blueMediumVariant,
        ],
      ],
      false,
    ],
  ])(
    'having %s',
    (
      _: string,
      argumentsFixture: Parameters<typeof canOptionsTellVariantsApart>,
      expectedResult: ReturnType<typeof canOptionsTellVariantsApart>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = canOptionsTellVariantsApart(...argumentsFixture);
        });

        it('should return the expected result', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});

import { beforeAll, describe, expect, it } from 'vitest';

import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.ts';
import { readChosenValueIds } from './readChosenValueIds.ts';

describe(readChosenValueIds, () => {
  describe.each<
    [
      string,
      Parameters<typeof readChosenValueIds>,
      ReturnType<typeof readChosenValueIds>,
    ]
  >([
    [
      'a variant with a value of each option',
      [
        [
          PublishedProductFixtures.sizeOption,
          PublishedProductFixtures.colorOption,
        ],
        PublishedProductFixtures.redMediumVariant,
      ],
      {
        ['70000000-0000-4000-8000-000000000001']:
          '71000000-0000-4000-8000-000000000001',
        ['70000000-0000-4000-8000-000000000002']:
          '71000000-0000-4000-8000-000000000011',
      },
    ],
    [
      'a variant without a value of an option',
      [
        [
          PublishedProductFixtures.sizeOption,
          PublishedProductFixtures.colorOption,
        ],
        {
          ...PublishedProductFixtures.redMediumVariant,
          optionValueIds: ['71000000-0000-4000-8000-000000000001'],
        },
      ],
      {
        ['70000000-0000-4000-8000-000000000001']:
          '71000000-0000-4000-8000-000000000001',
      },
    ],
    [
      'no variant',
      [
        [
          PublishedProductFixtures.sizeOption,
          PublishedProductFixtures.colorOption,
        ],
        undefined,
      ],
      {},
    ],
  ])(
    'having %s',
    (
      _: string,
      argumentsFixture: Parameters<typeof readChosenValueIds>,
      expectedResult: ReturnType<typeof readChosenValueIds>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readChosenValueIds(...argumentsFixture);
        });

        it('should return the value of each option that the variant has', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});

import { beforeAll, describe, expect, it } from 'vitest';

import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.ts';
import { buildOptionChoices } from './buildOptionChoices.ts';

describe(buildOptionChoices, () => {
  describe.each<
    [
      string,
      Parameters<typeof buildOptionChoices>,
      ReturnType<typeof buildOptionChoices>,
    ]
  >([
    [
      'no chosen values',
      [
        PublishedProductFixtures.sizeOption,
        PublishedProductFixtures.anyVariants,
        {},
      ],
      [
        {
          isAvailable: true,
          label: 'M',
          value: '71000000-0000-4000-8000-000000000001',
        },
        {
          isAvailable: true,
          label: 'L',
          value: '71000000-0000-4000-8000-000000000002',
        },
      ],
    ],
    [
      'a chosen value of another option',
      [
        PublishedProductFixtures.sizeOption,
        PublishedProductFixtures.anyVariants,
        {
          ['70000000-0000-4000-8000-000000000002']:
            '71000000-0000-4000-8000-000000000011',
        },
      ],
      [
        {
          isAvailable: true,
          label: 'M',
          value: '71000000-0000-4000-8000-000000000001',
        },
        {
          isAvailable: false,
          label: 'L',
          value: '71000000-0000-4000-8000-000000000002',
        },
      ],
    ],
    [
      'a chosen value of the same option',
      [
        PublishedProductFixtures.sizeOption,
        PublishedProductFixtures.anyVariants,
        {
          ['70000000-0000-4000-8000-000000000001']:
            '71000000-0000-4000-8000-000000000001',
        },
      ],
      [
        {
          isAvailable: true,
          label: 'M',
          value: '71000000-0000-4000-8000-000000000001',
        },
        {
          isAvailable: true,
          label: 'L',
          value: '71000000-0000-4000-8000-000000000002',
        },
      ],
    ],
  ])(
    'having %s',
    (
      _: string,
      argumentsFixture: Parameters<typeof buildOptionChoices>,
      expectedResult: ReturnType<typeof buildOptionChoices>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildOptionChoices(...argumentsFixture);
        });

        it('should mark the values that no variant has with the other chosen ones', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});

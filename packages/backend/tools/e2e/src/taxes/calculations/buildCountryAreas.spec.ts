import { beforeAll, describe, expect, it } from 'vitest';

import { buildCountryAreas } from './buildCountryAreas.js';

describe(buildCountryAreas, () => {
  describe.each<[string, string[], object[]]>([
    ['no excluded provinces', [], []],
    [
      'an excluded province',
      ['TF'],
      [
        {
          city: null,
          countryCode: 'ES',
          effect: 'exclude',
          postalCode: null,
          provinceCode: 'TF',
        },
      ],
    ],
  ])(
    'having %s',
    (_: string, provinceCodesFixture: string[], expectedExcluded: object[]) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildCountryAreas('ES', provinceCodesFixture);
        });

        it('should include the country and exclude the provinces', () => {
          expect(result).toStrictEqual([
            {
              city: null,
              countryCode: 'ES',
              effect: 'include',
              postalCode: null,
              provinceCode: null,
            },
            ...expectedExcluded,
          ]);
        });
      });
    },
  );
});

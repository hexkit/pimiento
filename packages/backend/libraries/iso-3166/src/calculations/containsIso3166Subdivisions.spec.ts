import { beforeAll, describe, expect, it } from 'vitest';

import { containsIso3166Subdivisions } from './containsIso3166Subdivisions.js';

describe(containsIso3166Subdivisions, () => {
  describe.each<[string, string, string, boolean]>([
    ['a community of several provinces', 'ES', 'PV', true],
    ['a province', 'ES', 'BI', false],
    ['a city without provinces', 'ES', 'CE', false],
    ['a nation whose councils the package misplaces', 'GB', 'SCT', true],
    ['a council of Scotland', 'GB', 'EDH', false],
    ['an unassigned code', 'ES', 'XX', false],
  ])(
    'having %s',
    (
      _: string,
      countryCodeFixture: string,
      subdivisionCodeFixture: string,
      expected: boolean,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = containsIso3166Subdivisions(
            countryCodeFixture,
            subdivisionCodeFixture,
          );
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

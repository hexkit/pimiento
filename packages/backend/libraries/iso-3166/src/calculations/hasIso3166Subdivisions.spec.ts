import { beforeAll, describe, expect, it } from 'vitest';

import { hasIso3166Subdivisions } from './hasIso3166Subdivisions.js';

describe(hasIso3166Subdivisions, () => {
  describe.each<[string, string, boolean]>([
    ['a country with subdivisions', 'ES', true],
    ['a country without subdivisions', 'PR', false],
    ['an unassigned code', 'XX', false],
  ])(
    'having %s',
    (_: string, countryCodeFixture: string, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = hasIso3166Subdivisions(countryCodeFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});

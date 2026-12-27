import { beforeAll, describe, expect, it } from 'vitest';

import { isIso3166SubdivisionCode } from './isIso3166SubdivisionCode.js';

describe(isIso3166SubdivisionCode, () => {
  describe.each<[string, string, string, boolean]>([
    ['a province of the country', 'ES', 'M', true],
    ['an autonomous community of the country', 'ES', 'MD', true],
    ['a lowercase code', 'ES', 'm', false],
    ['an unassigned code', 'ES', 'XX', false],
    ['a subdivision of another country', 'FR', 'M', false],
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
          result = isIso3166SubdivisionCode(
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

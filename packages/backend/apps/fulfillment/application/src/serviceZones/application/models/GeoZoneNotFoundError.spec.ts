import { beforeAll, describe, expect, it } from 'vitest';

import { GeoZoneNotFoundError } from './GeoZoneNotFoundError.js';

describe(GeoZoneNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a GeoZoneNotFoundError', new GeoZoneNotFoundError(), true],
      [
        'an object marked by another copy of GeoZoneNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isGeoZoneNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'GeoZoneNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = GeoZoneNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});

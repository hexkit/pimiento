import { beforeAll, describe, expect, it } from 'vitest';

import { TooManyGeoZonesError } from './TooManyGeoZonesError.js';

describe(TooManyGeoZonesError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TooManyGeoZonesError', new TooManyGeoZonesError(), true],
      [
        'an object marked by another copy of TooManyGeoZonesError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isTooManyGeoZonesError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TooManyGeoZonesError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TooManyGeoZonesError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});

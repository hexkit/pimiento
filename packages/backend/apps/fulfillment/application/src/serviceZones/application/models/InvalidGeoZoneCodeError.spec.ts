import { beforeAll, describe, expect, it } from 'vitest';

import { InvalidGeoZoneCodeError } from './InvalidGeoZoneCodeError.js';

describe(InvalidGeoZoneCodeError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a InvalidGeoZoneCodeError', new InvalidGeoZoneCodeError(), true],
      [
        'an object marked by another copy of InvalidGeoZoneCodeError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isInvalidGeoZoneCodeError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'InvalidGeoZoneCodeError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = InvalidGeoZoneCodeError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});

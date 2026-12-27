import { beforeAll, describe, expect, it } from 'vitest';

import { TaxZoneInUseError } from './TaxZoneInUseError.js';

describe(TaxZoneInUseError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxZoneInUseError', new TaxZoneInUseError(), true],
      [
        'an object marked by another copy of TaxZoneInUseError',
        {
          [Symbol.for('@pimiento/backend-tax-application/isTaxZoneInUseError')]:
            true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxZoneInUseError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxZoneInUseError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});

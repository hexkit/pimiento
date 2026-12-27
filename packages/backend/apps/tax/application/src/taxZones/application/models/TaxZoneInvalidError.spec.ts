import { beforeAll, describe, expect, it } from 'vitest';

import { TaxZoneInvalidError } from './TaxZoneInvalidError.js';

describe(TaxZoneInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxZoneInvalidError', new TaxZoneInvalidError(), true],
      [
        'an object marked by another copy of TaxZoneInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-tax-application/isTaxZoneInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxZoneInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxZoneInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});

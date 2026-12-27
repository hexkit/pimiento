import { beforeAll, describe, expect, it } from 'vitest';

import { TaxZoneNotFoundError } from './TaxZoneNotFoundError.js';

describe(TaxZoneNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxZoneNotFoundError', new TaxZoneNotFoundError(), true],
      [
        'an object marked by another copy of TaxZoneNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-tax-application/isTaxZoneNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxZoneNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxZoneNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});

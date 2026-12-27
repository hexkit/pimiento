import { beforeAll, describe, expect, it } from 'vitest';

import { TaxRelationCycleError } from './TaxRelationCycleError.js';

describe(TaxRelationCycleError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxRelationCycleError', new TaxRelationCycleError(), true],
      [
        'an object marked by another copy of TaxRelationCycleError',
        {
          [Symbol.for(
            '@pimiento/backend-tax-application/isTaxRelationCycleError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxRelationCycleError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxRelationCycleError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});

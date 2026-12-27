import { beforeAll, describe, expect, it } from 'vitest';

import { TaxRequirementNotFoundError } from './TaxRequirementNotFoundError.js';

describe(TaxRequirementNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a TaxRequirementNotFoundError',
        new TaxRequirementNotFoundError(),
        true,
      ],
      [
        'an object marked by another copy of TaxRequirementNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-tax-application/isTaxRequirementNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxRequirementNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxRequirementNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});

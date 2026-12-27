import { beforeAll, describe, expect, it } from 'vitest';

import { TaxClassNameAlreadyUsedError } from './TaxClassNameAlreadyUsedError.js';

describe(TaxClassNameAlreadyUsedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a TaxClassNameAlreadyUsedError',
        new TaxClassNameAlreadyUsedError(),
        true,
      ],
      [
        'an object marked by another copy of TaxClassNameAlreadyUsedError',
        {
          [Symbol.for(
            '@pimiento/backend-tax-application/isTaxClassNameAlreadyUsedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxClassNameAlreadyUsedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxClassNameAlreadyUsedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});

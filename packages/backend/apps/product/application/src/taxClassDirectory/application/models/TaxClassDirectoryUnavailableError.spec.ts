import { beforeAll, describe, expect, it } from 'vitest';

import { TaxClassDirectoryUnavailableError } from './TaxClassDirectoryUnavailableError.js';

describe(TaxClassDirectoryUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a TaxClassDirectoryUnavailableError',
        new TaxClassDirectoryUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of TaxClassDirectoryUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isTaxClassDirectoryUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxClassDirectoryUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxClassDirectoryUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});

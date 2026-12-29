import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxBracket } from '@pimiento/backend-http';

import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { readTaxBracket } from './readTaxBracket.ts';

describe(readTaxBracket, () => {
  describe.each<[string, FormData, TaxBracket | undefined]>([
    [
      'a bracket',
      FormDataFixtures.withFields([
        ['b.from', '110.00'],
        ['b.rate', '4'],
      ]),
      { from: { decimals: 2, value: 11000 }, rate: { decimals: 2, value: 4 } },
    ],
    [
      'an invalid start',
      FormDataFixtures.withFields([
        ['b.from', 'x'],
        ['b.rate', '4'],
      ]),
      undefined,
    ],
    [
      'an invalid rate',
      FormDataFixtures.withFields([
        ['b.from', '0'],
        ['b.rate', 'x'],
      ]),
      undefined,
    ],
  ])(
    'having %s',
    (_: string, inputFixture: FormData, expected: TaxBracket | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxBracket(inputFixture, 'b');
        });

        it('should return the bracket', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

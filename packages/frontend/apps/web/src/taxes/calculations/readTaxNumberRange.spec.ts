import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxNumberRangeCreation } from '@pimiento/backend-http';

import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { readTaxNumberRange } from './readTaxNumberRange.ts';

describe(readTaxNumberRange, () => {
  describe.each<[string, FormData, TaxNumberRangeCreation | undefined]>([
    [
      'both ends',
      FormDataFixtures.withFields([
        ['range.from', '5.0'],
        ['range.to', '8'],
      ]),
      { from: { decimals: 1, value: 50 }, to: { decimals: 0, value: 8 } },
    ],
    [
      'only a start',
      FormDataFixtures.withFields([
        ['range.from', '5'],
        ['range.to', ''],
      ]),
      { from: { decimals: 0, value: 5 }, to: null },
    ],
    [
      'only an end',
      FormDataFixtures.withFields([
        ['range.from', ''],
        ['range.to', '8'],
      ]),
      { from: null, to: { decimals: 0, value: 8 } },
    ],
    [
      'no end',
      FormDataFixtures.withFields([
        ['range.from', ''],
        ['range.to', ''],
      ]),
      undefined,
    ],
    [
      'an invalid start',
      FormDataFixtures.withFields([
        ['range.from', 'five'],
        ['range.to', '8'],
      ]),
      undefined,
    ],
    [
      'an invalid end',
      FormDataFixtures.withFields([
        ['range.from', '5'],
        ['range.to', 'eight'],
      ]),
      undefined,
    ],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: FormData,
      expected: TaxNumberRangeCreation | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxNumberRange(inputFixture, 'range');
        });

        it('should return the range', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxAttributeTestCreation } from '@pimiento/backend-http';

import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { readTaxAttributeTest } from './readTaxAttributeTest.ts';

describe(readTaxAttributeTest, () => {
  describe.each<[string, FormData, TaxAttributeTestCreation | undefined]>([
    [
      'a flag',
      FormDataFixtures.withFields([
        ['test.type', 'flag'],
        ['test.flag', 'true'],
      ]),
      { flag: true, type: 'flag' },
    ],
    [
      'a number',
      FormDataFixtures.withFields([
        ['test.type', 'number'],
        ['test.from', '5'],
        ['test.to', ''],
      ]),
      { range: { from: { decimals: 0, value: 5 }, to: null }, type: 'number' },
    ],
    [
      'an invalid number',
      FormDataFixtures.withFields([['test.type', 'number']]),
      undefined,
    ],
    [
      'a presence',
      FormDataFixtures.withFields([
        ['test.type', 'presence'],
        ['test.isPresent', 'true'],
      ]),
      { isPresent: true, type: 'presence' },
    ],
    [
      'texts',
      FormDataFixtures.withFields([
        ['test.type', 'text'],
        ['test.isNegated', 'false'],
        ['test.values', 'a '],
        ['test.values', 'b'],
      ]),
      { isNegated: false, type: 'text', values: ['a ', 'b'] },
    ],
    [
      'no texts',
      FormDataFixtures.withFields([['test.type', 'text']]),
      undefined,
    ],
    ['no type', FormDataFixtures.withFields([]), undefined],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: FormData,
      expected: TaxAttributeTestCreation | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxAttributeTest(inputFixture, 'test');
        });

        it('should return the test', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

import { beforeAll, describe, expect, it } from 'vitest';

import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { type TaxItemKind } from '../models/TaxItemKind.ts';
import { readTaxItemKind } from './readTaxItemKind.ts';

describe(readTaxItemKind, () => {
  describe.each<[string, FormData, TaxItemKind]>([
    ['a tax', FormDataFixtures.withFields([['kind', 'tax']]), 'tax'],
    [
      'a tax requirement',
      FormDataFixtures.withFields([['kind', 'taxRequirement']]),
      'taxRequirement',
    ],
    [
      'a tax zone',
      FormDataFixtures.withFields([['kind', 'taxZone']]),
      'taxZone',
    ],
  ])(
    'having %s',
    (_: string, inputFixture: FormData, expected: TaxItemKind) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxItemKind(inputFixture);
        });

        it('should return the kind', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

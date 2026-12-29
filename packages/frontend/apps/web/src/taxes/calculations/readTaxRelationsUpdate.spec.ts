import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxUpdate } from '@pimiento/backend-http';

import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { readTaxRelationsUpdate } from './readTaxRelationsUpdate.ts';

describe(readTaxRelationsUpdate, () => {
  describe.each<[string, FormData, TaxUpdate | undefined]>([
    [
      'a relation',
      FormDataFixtures.withFields([
        ['relations.keys', '0'],
        ['relations.0.kind', 'credits'],
        ['relations.0.relatedTaxId', 'tax-id'],
        ['relations.0.conditions.keys', '0'],
        ['relations.0.conditions.0.type', 'buyer-kind'],
        ['relations.0.conditions.0.buyerKind', 'business'],
      ]),
      {
        relations: [
          {
            conditions: [{ buyerKind: 'business', type: 'buyer-kind' }],
            kind: 'credits',
            relatedTaxId: 'tax-id',
          },
        ],
      },
    ],
    ['no relations', FormDataFixtures.withFields([]), { relations: [] }],
    [
      'an invalid relation',
      FormDataFixtures.withFields([['relations.keys', '0']]),
      undefined,
    ],
  ])(
    'having %s',
    (_: string, inputFixture: FormData, expected: TaxUpdate | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxRelationsUpdate(inputFixture);
        });

        it('should return the update', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

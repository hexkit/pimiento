import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxRelationCreation } from '@pimiento/backend-http';

import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { readTaxRelation } from './readTaxRelation.ts';

describe(readTaxRelation, () => {
  describe.each<[string, FormData, TaxRelationCreation | undefined]>([
    [
      'conditions',
      FormDataFixtures.withFields([
        ['relations.0.kind', 'credits'],
        ['relations.0.relatedTaxId', 'tax-id'],
        ['relations.0.conditions.keys', '0'],
        ['relations.0.conditions.0.type', 'buyer-kind'],
        ['relations.0.conditions.0.buyerKind', 'business'],
      ]),
      {
        conditions: [{ buyerKind: 'business', type: 'buyer-kind' }],
        kind: 'credits',
        relatedTaxId: 'tax-id',
      },
    ],
    [
      'no conditions',
      FormDataFixtures.withFields([
        ['relations.0.kind', 'credits'],
        ['relations.0.relatedTaxId', 'tax-id'],
      ]),
      { conditions: [], kind: 'credits', relatedTaxId: 'tax-id' },
    ],
    [
      'an invalid condition',
      FormDataFixtures.withFields([
        ['relations.0.kind', 'credits'],
        ['relations.0.relatedTaxId', 'tax-id'],
        ['relations.0.conditions.keys', '0'],
      ]),
      undefined,
    ],
    [
      'no kind',
      FormDataFixtures.withFields([['relations.0.relatedTaxId', 'tax-id']]),
      undefined,
    ],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: FormData,
      expected: TaxRelationCreation | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxRelation(inputFixture, 'relations.0');
        });

        it('should return the relation', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

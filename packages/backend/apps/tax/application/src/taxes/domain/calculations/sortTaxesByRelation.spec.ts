import { beforeAll, describe, expect, it } from 'vitest';

import { type RelatedTax } from '../models/RelatedTax.js';
import { type TaxRelation } from '../models/TaxRelation.js';
import { TaxRelationCycleError } from '../models/TaxRelationCycleError.js';
import { sortTaxesByRelation } from './sortTaxesByRelation.js';

function buildRelatedTax(id: string, relatedTaxIds: string[]): RelatedTax {
  return {
    id,
    relations: relatedTaxIds.map(
      (relatedTaxId: string): Pick<TaxRelation, 'relatedTaxId'> => ({
        relatedTaxId,
      }),
    ),
  };
}

describe(sortTaxesByRelation, () => {
  describe.each<[string, RelatedTax[], string[]]>([
    [
      'taxes without relations',
      [buildRelatedTax('a', []), buildRelatedTax('b', [])],
      ['a', 'b'],
    ],
    [
      'a tax before the ones it is related to',
      [
        buildRelatedTax('a', ['b', 'c']),
        buildRelatedTax('b', ['c']),
        buildRelatedTax('c', []),
      ],
      ['c', 'b', 'a'],
    ],
    [
      'a relation to a tax that is not in the list',
      [buildRelatedTax('a', ['z'])],
      ['a'],
    ],
  ])(
    'having %s',
    (_: string, taxesFixture: RelatedTax[], expected: string[]) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = sortTaxesByRelation(taxesFixture).map(
            (tax: RelatedTax): string => tax.id,
          );
        });

        it('should return the related taxes first', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );

  describe.each<[string, RelatedTax[]]>([
    ['a tax with a relation to itself', [buildRelatedTax('a', ['a'])]],
    [
      'three taxes in a cycle',
      [
        buildRelatedTax('a', ['b']),
        buildRelatedTax('b', ['c']),
        buildRelatedTax('c', ['a']),
      ],
    ],
  ])('having %s', (_: string, taxesFixture: RelatedTax[]) => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          sortTaxesByRelation(taxesFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw a TaxRelationCycleError', () => {
        expect(TaxRelationCycleError.is(thrown)).toBe(true);
      });
    });
  });
});

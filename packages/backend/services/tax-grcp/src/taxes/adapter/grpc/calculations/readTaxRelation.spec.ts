import { beforeAll, describe, expect, it } from 'vitest';

import { TaxRelationKind } from '@pimiento/backend-tax-application';
import {
  TaxRelationKind as TaxRelationKindMessage,
  type TaxRelation as TaxRelationMessage,
} from '@pimiento/backend-tax-grpc';

import { readTaxRelation } from './readTaxRelation.js';

describe(readTaxRelation, () => {
  describe.each<[string, TaxRelationMessage, unknown]>([
    [
      'no conditions',
      {
        conditions: [],
        kind: TaxRelationKindMessage.TAX_RELATION_KIND_CREDITS,
        relatedTaxId: 'iva',
      },
      { conditions: [], kind: TaxRelationKind.credits, relatedTaxId: 'iva' },
    ],
  ])(
    'having %s',
    (_: string, messageFixture: TaxRelationMessage, expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxRelation(messageFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

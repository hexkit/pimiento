import { beforeAll, describe, expect, it } from 'vitest';

import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { buildGrpcTaxRelation } from './buildGrpcTaxRelation.js';

describe(buildGrpcTaxRelation, () => {
  describe('having the relations of a tax', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = TaxFixtures.anyHttpTax.relations.map(buildGrpcTaxRelation);
      });

      it('should return the relations', () => {
        expect(result).toStrictEqual(TaxFixtures.anyTax.relations);
      });
    });
  });
});

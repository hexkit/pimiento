import { beforeAll, describe, expect, it } from 'vitest';

import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { buildGrpcUpdateTaxRequest } from './buildGrpcUpdateTaxRequest.js';

describe(buildGrpcUpdateTaxRequest, () => {
  describe('having every field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcUpdateTaxRequest(TaxFixtures.anyTax, {
          effect: TaxFixtures.anyHttpTax.effect,
          isNeverIncluded: TaxFixtures.anyHttpTax.isNeverIncluded,
          name: TaxFixtures.anyHttpTax.name,
          place: TaxFixtures.anyHttpTax.place,
          relations: TaxFixtures.anyHttpTax.relations,
          rounding: TaxFixtures.anyHttpTax.rounding,
          taxZoneId: TaxFixtures.anyHttpTax.taxZoneId,
        });
      });

      it('should return every field', () => {
        expect(result).toStrictEqual({
          effect: TaxFixtures.anyTax.effect,
          id: TaxFixtures.anyTax.id,
          name: TaxFixtures.anyTax.name,
          neverIncluded: TaxFixtures.anyTax.neverIncluded,
          place: TaxFixtures.anyTax.place,
          relations: { values: TaxFixtures.anyTax.relations },
          rounding: TaxFixtures.anyTax.rounding,
          storeId: TaxFixtures.anyTax.storeId,
          taxZoneId: TaxFixtures.anyTax.taxZoneId,
        });
      });
    });
  });

  describe('having no field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcUpdateTaxRequest(TaxFixtures.anyTax, {});
      });

      it('should return only the identifiers', () => {
        expect(result).toStrictEqual({
          effect: undefined,
          id: TaxFixtures.anyTax.id,
          name: undefined,
          neverIncluded: undefined,
          place: undefined,
          relations: undefined,
          rounding: undefined,
          storeId: TaxFixtures.anyTax.storeId,
          taxZoneId: undefined,
        });
      });
    });
  });
});

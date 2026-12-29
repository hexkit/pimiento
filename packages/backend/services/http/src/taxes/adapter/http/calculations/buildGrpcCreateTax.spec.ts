import { beforeAll, describe, expect, it } from 'vitest';

import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { buildGrpcCreateTax } from './buildGrpcCreateTax.js';

describe(buildGrpcCreateTax, () => {
  describe('having every field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcCreateTax({
          effect: TaxFixtures.anyHttpTax.effect,
          isNeverIncluded: TaxFixtures.anyHttpTax.isNeverIncluded,
          name: TaxFixtures.anyHttpTax.name,
          place: TaxFixtures.anyHttpTax.place,
          relations: TaxFixtures.anyHttpTax.relations,
          rounding: TaxFixtures.anyHttpTax.rounding,
          scope: TaxFixtures.anyHttpTax.scope,
          taxZoneId: TaxFixtures.anyHttpTax.taxZoneId,
        });
      });

      it('should return every field', () => {
        expect(result).toStrictEqual({
          effect: TaxFixtures.anyTax.effect,
          name: TaxFixtures.anyTax.name,
          neverIncluded: true,
          place: TaxFixtures.anyTax.place,
          relations: TaxFixtures.anyTax.relations,
          rounding: TaxFixtures.anyTax.rounding,
          scope: TaxFixtures.anyTax.scope,
          taxZoneId: TaxFixtures.anyTax.taxZoneId,
        });
      });
    });
  });

  describe('having only the required fields', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcCreateTax({
          effect: TaxFixtures.anyHttpTax.effect,
          name: TaxFixtures.anyHttpTax.name,
          place: TaxFixtures.anyHttpTax.place,
          rounding: TaxFixtures.anyHttpTax.rounding,
          scope: TaxFixtures.anyHttpTax.scope,
          taxZoneId: TaxFixtures.anyHttpTax.taxZoneId,
        });
      });

      it('should return a tax that can be included, without relations', () => {
        expect(result).toStrictEqual({
          effect: TaxFixtures.anyTax.effect,
          name: TaxFixtures.anyTax.name,
          neverIncluded: false,
          place: TaxFixtures.anyTax.place,
          relations: [],
          rounding: TaxFixtures.anyTax.rounding,
          scope: TaxFixtures.anyTax.scope,
          taxZoneId: TaxFixtures.anyTax.taxZoneId,
        });
      });
    });
  });
});

import { beforeAll, describe, expect, it } from 'vitest';

import { TaxZoneAreaEffect } from '@pimiento/backend-tax-grpc';

import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { buildGrpcTaxZoneArea } from './buildGrpcTaxZoneArea.js';

describe(buildGrpcTaxZoneArea, () => {
  describe('having the areas of a tax zone', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = TaxFixtures.anyHttpTaxZone.areas.map(buildGrpcTaxZoneArea);
      });

      it('should return the areas', () => {
        expect(result).toStrictEqual(TaxFixtures.anyTaxZone.areas);
      });
    });
  });

  describe('having only the required fields', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcTaxZoneArea({ countryCode: 'ES', effect: 'include' });
      });

      it('should return the other fields unset', () => {
        expect(result).toStrictEqual({
          city: undefined,
          countryCode: 'ES',
          effect: TaxZoneAreaEffect.TAX_ZONE_AREA_EFFECT_INCLUDE,
          postalCode: undefined,
          provinceCode: undefined,
        });
      });
    });
  });
});

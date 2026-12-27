import { beforeAll, describe, expect, it } from 'vitest';

import {
  type TaxZone,
  TaxZoneAreaEffect,
} from '@pimiento/backend-tax-application';
import { TaxZoneAreaEffect as TaxZoneAreaEffectMessage } from '@pimiento/backend-tax-grpc';

import { TaxZoneGrpcFixtures } from '../fixtures/TaxZoneGrpcFixtures.js';
import { buildTaxZoneMessage } from './buildTaxZoneMessage.js';

describe(buildTaxZoneMessage, () => {
  describe.each<[string, TaxZone, unknown]>([
    [
      'a taxZone',
      TaxZoneGrpcFixtures.taxZone,
      TaxZoneGrpcFixtures.taxZoneMessage,
    ],
    [
      'an area without optional fields',
      {
        ...TaxZoneGrpcFixtures.taxZone,
        areas: [
          {
            city: null,
            countryCode: 'ES',
            effect: TaxZoneAreaEffect.exclude,
            postalCode: null,
            provinceCode: null,
          },
        ],
      },
      {
        ...TaxZoneGrpcFixtures.taxZoneMessage,
        areas: [
          {
            city: undefined,
            countryCode: 'ES',
            effect: TaxZoneAreaEffectMessage.TAX_ZONE_AREA_EFFECT_EXCLUDE,
            postalCode: undefined,
            provinceCode: undefined,
          },
        ],
      },
    ],
  ])('having %s', (_: string, taxZoneFixture: TaxZone, expected: unknown) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildTaxZoneMessage(taxZoneFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});

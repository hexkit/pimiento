import { beforeAll, describe, expect, it } from 'vitest';

import {
  TaxZoneAreaEffect,
  TaxZonePostalCodeType,
} from '@pimiento/backend-tax-application';
import {
  TaxZoneAreaEffect as TaxZoneAreaEffectMessage,
  type TaxZoneArea as TaxZoneAreaMessage,
} from '@pimiento/backend-tax-grpc';

import { readTaxZoneArea } from './readTaxZoneArea.js';

describe(readTaxZoneArea, () => {
  describe.each<[string, TaxZoneAreaMessage, unknown]>([
    [
      'only a country',
      {
        countryCode: 'ES',
        effect: TaxZoneAreaEffectMessage.TAX_ZONE_AREA_EFFECT_INCLUDE,
      },
      {
        city: null,
        countryCode: 'ES',
        effect: TaxZoneAreaEffect.include,
        postalCode: null,
        provinceCode: null,
      },
    ],
    [
      'an exact postal code',
      {
        countryCode: 'ES',
        effect: TaxZoneAreaEffectMessage.TAX_ZONE_AREA_EFFECT_INCLUDE,
        postalCode: { $case: 'postalCodeExact', postalCodeExact: '28013' },
      },
      {
        city: null,
        countryCode: 'ES',
        effect: TaxZoneAreaEffect.include,
        postalCode: { type: TaxZonePostalCodeType.exact, value: '28013' },
        provinceCode: null,
      },
    ],
    [
      'a postal code prefix',
      {
        countryCode: 'ES',
        effect: TaxZoneAreaEffectMessage.TAX_ZONE_AREA_EFFECT_INCLUDE,
        postalCode: { $case: 'postalCodePrefix', postalCodePrefix: '28' },
      },
      {
        city: null,
        countryCode: 'ES',
        effect: TaxZoneAreaEffect.include,
        postalCode: { type: TaxZonePostalCodeType.prefix, value: '28' },
        provinceCode: null,
      },
    ],
    [
      'a postal code range',
      {
        countryCode: 'ES',
        effect: TaxZoneAreaEffectMessage.TAX_ZONE_AREA_EFFECT_INCLUDE,
        postalCode: {
          $case: 'postalCodeRange',
          postalCodeRange: { from: '1', to: '2' },
        },
      },
      {
        city: null,
        countryCode: 'ES',
        effect: TaxZoneAreaEffect.include,
        postalCode: { from: '1', to: '2', type: TaxZonePostalCodeType.range },
        provinceCode: null,
      },
    ],
  ])(
    'having %s',
    (_: string, messageFixture: TaxZoneAreaMessage, expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxZoneArea(messageFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});

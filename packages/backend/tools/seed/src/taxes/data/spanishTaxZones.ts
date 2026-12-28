import {
  type CreateTaxZone,
  type TaxZoneArea,
  TaxZoneAreaEffect,
} from '@pimiento/backend-tax-grpc';

export const CANARY_ISLANDS_ZONE_NAME: string = 'Canary Islands';
export const CEUTA_ZONE_NAME: string = 'Ceuta';
export const EU_VAT_ZONE_NAME: string = 'European Union VAT area';
export const MELILLA_ZONE_NAME: string = 'Melilla';
export const SPANISH_VAT_ZONE_NAME: string =
  'Spanish mainland and Balearic Islands';

const CANARY_ISLANDS_POSTAL_CODE_PREFIXES: readonly string[] = ['35', '38'];
const CEUTA_POSTAL_CODE_PREFIXES: readonly string[] = ['51'];
const MELILLA_POSTAL_CODE_PREFIXES: readonly string[] = ['52'];

const EU_COUNTRY_CODES: readonly string[] = [
  'AT',
  'BE',
  'BG',
  'CY',
  'CZ',
  'DE',
  'DK',
  'EE',
  'ES',
  'FI',
  'FR',
  'GR',
  'HR',
  'HU',
  'IE',
  'IT',
  'LT',
  'LU',
  'LV',
  'MT',
  'NL',
  'PL',
  'PT',
  'RO',
  'SE',
  'SI',
  'SK',
];

/** The postal code alone places a Spanish address in one of the territories. */
function buildSpanishAreas(
  postalCodePrefixes: readonly string[],
  effect: TaxZoneAreaEffect,
): TaxZoneArea[] {
  return postalCodePrefixes.map((postalCodePrefix: string): TaxZoneArea => ({
    countryCode: 'ES',
    effect,
    postalCode: { $case: 'postalCodePrefix', postalCodePrefix },
  }));
}

function buildCountryArea(countryCode: string): TaxZoneArea {
  return {
    countryCode,
    effect: TaxZoneAreaEffect.TAX_ZONE_AREA_EFFECT_INCLUDE,
  };
}

const AREAS_OUTSIDE_THE_SPANISH_VAT: readonly TaxZoneArea[] = buildSpanishAreas(
  [
    ...CANARY_ISLANDS_POSTAL_CODE_PREFIXES,
    ...CEUTA_POSTAL_CODE_PREFIXES,
    ...MELILLA_POSTAL_CODE_PREFIXES,
  ],
  TaxZoneAreaEffect.TAX_ZONE_AREA_EFFECT_EXCLUDE,
);

export const SPANISH_TAX_ZONES: readonly CreateTaxZone[] = [
  {
    areas: [buildCountryArea('ES'), ...AREAS_OUTSIDE_THE_SPANISH_VAT],
    name: SPANISH_VAT_ZONE_NAME,
  },
  {
    areas: [
      ...EU_COUNTRY_CODES.map(buildCountryArea),
      ...AREAS_OUTSIDE_THE_SPANISH_VAT,
    ],
    name: EU_VAT_ZONE_NAME,
  },
  {
    areas: buildSpanishAreas(
      CANARY_ISLANDS_POSTAL_CODE_PREFIXES,
      TaxZoneAreaEffect.TAX_ZONE_AREA_EFFECT_INCLUDE,
    ),
    name: CANARY_ISLANDS_ZONE_NAME,
  },
  {
    areas: buildSpanishAreas(
      CEUTA_POSTAL_CODE_PREFIXES,
      TaxZoneAreaEffect.TAX_ZONE_AREA_EFFECT_INCLUDE,
    ),
    name: CEUTA_ZONE_NAME,
  },
  {
    areas: buildSpanishAreas(
      MELILLA_POSTAL_CODE_PREFIXES,
      TaxZoneAreaEffect.TAX_ZONE_AREA_EFFECT_INCLUDE,
    ),
    name: MELILLA_ZONE_NAME,
  },
];

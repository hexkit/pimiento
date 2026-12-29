import { type TaxZoneAreaEffect } from '@pimiento/backend-http';

import { type TaxZonePostalCodeKind } from './TaxZonePostalCodeKind.ts';

export interface TaxZoneAreaDraft {
  city: string;
  countryCodes: readonly string[];
  effect: TaxZoneAreaEffect;
  postalCodeFrom: string;
  postalCodeKind: TaxZonePostalCodeKind;
  postalCodes: string;
  postalCodeTo: string;
  provinceCodes: readonly string[];
}

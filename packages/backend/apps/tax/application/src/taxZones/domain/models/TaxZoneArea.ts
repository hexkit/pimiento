import { type TaxZoneAreaEffect } from './TaxZoneAreaEffect.js';
import { type TaxZonePostalCode } from './TaxZonePostalCode.js';

export interface TaxZoneArea {
  city: string | null;
  countryCode: string;
  effect: TaxZoneAreaEffect;
  postalCode: TaxZonePostalCode | null;
  provinceCode: string | null;
}

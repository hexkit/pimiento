import { type TaxZonePostalCodeType } from './TaxZonePostalCodeType.js';

export interface TaxZonePostalCodeValue {
  type: TaxZonePostalCodeType.exact | TaxZonePostalCodeType.prefix;
  value: string;
}

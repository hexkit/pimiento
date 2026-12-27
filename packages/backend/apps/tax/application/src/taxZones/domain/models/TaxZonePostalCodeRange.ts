import { type TaxZonePostalCodeType } from './TaxZonePostalCodeType.js';

export interface TaxZonePostalCodeRange {
  from: string;
  to: string;
  type: TaxZonePostalCodeType.range;
}

import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type TaxRateType } from './TaxRateType.js';

export interface TaxFlatRate {
  rate: Decimal;
  type: TaxRateType.flat;
}

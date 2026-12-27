import { type Decimal } from '../../../decimals/domain/models/Decimal.js';

export interface TaxNumberRange {
  from: Decimal | null;
  to: Decimal | null;
}

import { type Decimal } from '../../../decimals/domain/models/Decimal.js';

export interface TaxBracket {
  from: Decimal;
  rate: Decimal;
}

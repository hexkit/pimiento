import { type TaxBracketsRate } from './TaxBracketsRate.js';
import { type TaxFlatRate } from './TaxFlatRate.js';

export type TaxRate = TaxBracketsRate | TaxFlatRate;

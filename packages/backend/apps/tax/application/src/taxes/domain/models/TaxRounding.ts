import { type TaxRoundingLevel } from './TaxRoundingLevel.js';
import { type TaxRoundingMode } from './TaxRoundingMode.js';

export interface TaxRounding {
  level: TaxRoundingLevel;
  mode: TaxRoundingMode;
}

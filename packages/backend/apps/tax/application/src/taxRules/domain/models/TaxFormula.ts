import { type TaxOrderFeeFormula } from './TaxOrderFeeFormula.js';
import { type TaxPercentageFormula } from './TaxPercentageFormula.js';
import { type TaxUnitFormula } from './TaxUnitFormula.js';

export type TaxFormula =
  | TaxOrderFeeFormula
  | TaxPercentageFormula
  | TaxUnitFormula;

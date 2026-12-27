import { type TaxRequirement } from '../../../taxRequirements/domain/models/TaxRequirement.js';
import { type TaxedLine } from './TaxedLine.js';
import { type TaxTotals } from './TaxTotals.js';

export interface TaxCalculation {
  lines: readonly TaxedLine[];
  /** The ones that the options and the missing inputs name. */
  taxRequirements: readonly TaxRequirement[];
  /** Null unless every line has exactly one option. */
  totals: TaxTotals | null;
}

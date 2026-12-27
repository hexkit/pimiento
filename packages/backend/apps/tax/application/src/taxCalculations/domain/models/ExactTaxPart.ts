import { type AppliedTaxRule } from './AppliedTaxRule.js';
import { type TaxPart } from './TaxPart.js';

export interface ExactTaxPart extends AppliedTaxRule, TaxPart {
  isIncluded: boolean;
}

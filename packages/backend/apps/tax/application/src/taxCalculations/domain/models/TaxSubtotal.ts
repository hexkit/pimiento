import { type AppliedTax } from './AppliedTax.js';

export type TaxSubtotal = Omit<AppliedTax, 'isIncluded' | 'taxRuleId'>;

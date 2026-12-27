import { type ExactTaxPart } from './ExactTaxPart.js';
import { type Fraction } from './Fraction.js';
import { type TaxLine } from './TaxLine.js';

export interface ExactTaxLine {
  hasExactNetAmount: boolean;
  line: Pick<TaxLine, 'amount' | 'amountIncludesTax' | 'id' | 'type'>;
  netAmount: Fraction;
  parts: readonly ExactTaxPart[];
}

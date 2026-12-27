import { type TaxAttributeTestType } from './TaxAttributeTestType.js';

export interface TaxAttributeTextTest {
  isNegated: boolean;
  type: TaxAttributeTestType.text;
  values: readonly string[];
}

import { type TaxAttributeTestType } from './TaxAttributeTestType.js';
import { type TaxNumberRange } from './TaxNumberRange.js';

export interface TaxAttributeNumberTest {
  range: TaxNumberRange;
  type: TaxAttributeTestType.number;
}

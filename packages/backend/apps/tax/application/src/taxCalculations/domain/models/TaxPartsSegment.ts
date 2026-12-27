import { type NetAmountRange } from './NetAmountRange.js';
import { type TaxPart } from './TaxPart.js';

export interface TaxPartsSegment {
  parts: readonly TaxPart[];
  range: NetAmountRange;
}

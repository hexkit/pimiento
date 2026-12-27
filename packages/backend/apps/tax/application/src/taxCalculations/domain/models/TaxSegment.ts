import { type NetAmountRange } from './NetAmountRange.js';
import { type TaxPart } from './TaxPart.js';

/** Net amounts between two thresholds, where every tax is a straight line. */
export interface TaxSegment {
  partsByTaxId: ReadonlyMap<string, readonly TaxPart[]>;
  range: NetAmountRange;
}

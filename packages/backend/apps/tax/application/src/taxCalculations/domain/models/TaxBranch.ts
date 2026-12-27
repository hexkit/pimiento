import { type TaxAssumption } from './TaxAssumption.js';

export interface TaxBranch<TValue> {
  assumptions: readonly TaxAssumption[];
  value: TValue;
}

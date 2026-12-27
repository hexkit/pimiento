import { type TaxLineType } from './TaxLineType.js';

export interface TaxedLineSubject {
  /** The one of the tax for an order fee. */
  id: string;
  type: TaxLineType;
}

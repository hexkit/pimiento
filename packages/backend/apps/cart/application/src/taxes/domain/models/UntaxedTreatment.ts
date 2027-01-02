import { type UntaxedCategory } from './UntaxedCategory.js';

export interface UntaxedTreatment {
  readonly category: UntaxedCategory;
  /** A text for the invoice. */
  readonly reason: string | null;
  /** A code for the invoice, such as VATEX-EU-IC. */
  readonly reasonCode: string | null;
}

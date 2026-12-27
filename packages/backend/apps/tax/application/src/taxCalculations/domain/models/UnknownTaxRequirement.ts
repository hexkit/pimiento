import { type UnknownTaxFactType } from './UnknownTaxFactType.js';

export interface UnknownTaxRequirement {
  /** Null for a tax requirement of the whole order. */
  lineId: string | null;
  taxRequirementId: string;
  type: UnknownTaxFactType.requirement;
}

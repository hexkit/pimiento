import { type UnknownTaxFactType } from './UnknownTaxFactType.js';

export interface TaxRequirementAssumption {
  isMet: boolean;
  lineId: string | null;
  taxRequirementId: string;
  type: UnknownTaxFactType.requirement;
}

/** It is about every line when it names none. */
export interface TaxRequirementAnswer {
  isMet: boolean;
  lineIds: readonly string[];
  taxRequirementId: string;
}

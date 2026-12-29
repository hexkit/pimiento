import { type TaxRule } from '@pimiento/backend-http';

import { TAX_RULE_RANK_GAP } from '../models/taxAdministrationLimits.ts';

export function proposeTaxRuleRank(taxRules: readonly TaxRule[]): number {
  return (
    Math.max(0, ...taxRules.map(({ rank }: TaxRule): number => rank)) +
    TAX_RULE_RANK_GAP
  );
}

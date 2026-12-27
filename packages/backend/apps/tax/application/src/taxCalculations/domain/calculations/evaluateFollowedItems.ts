import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { type TaxRule } from '../../../taxRules/domain/models/TaxRule.js';
import { isAnyTrue } from '../../../truths/domain/calculations/isAnyTrue.js';
import { type Truth } from '../../../truths/domain/models/Truth.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type TaxLine } from '../models/TaxLine.js';
import { type UnknownTaxFact } from '../models/UnknownTaxFact.js';
import { matchTaxRuleInZone } from './matchTaxRuleInZone.js';

/** Whether a tax reaches any of the items that a shipping charge follows. */
export function evaluateFollowedItems(
  tax: Tax,
  line: TaxLine,
  context: TaxCalculationContext,
): Truth<UnknownTaxFact> {
  const taxRules: TaxRule[] = context.schedule.taxRules.filter(
    ({ taxId }: TaxRule): boolean => taxId === tax.id,
  );

  return isAnyTrue(
    line.followedItems.flatMap((item: TaxLine): Truth<UnknownTaxFact>[] =>
      taxRules.map((taxRule: TaxRule): Truth<UnknownTaxFact> =>
        matchTaxRuleInZone({ tax, taxRule }, item, context),
      ),
    ),
  );
}

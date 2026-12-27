import { type TaxRelation } from '../../../taxes/domain/models/TaxRelation.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type TaxLine } from '../models/TaxLine.js';
import { evaluateTaxConditions } from './evaluateTaxConditions.js';
import { requireDecided } from './requireDecided.js';

/** The related taxes of the relations whose conditions hold. */
export function findRelatedTaxIds(
  relations: readonly TaxRelation[],
  line: TaxLine,
  context: TaxCalculationContext,
): string[] {
  return [
    ...new Set(
      relations
        .filter(({ conditions }: TaxRelation): boolean =>
          requireDecided(evaluateTaxConditions(conditions, line, context)),
        )
        .map(({ relatedTaxId }: TaxRelation): string => relatedTaxId),
    ),
  ];
}

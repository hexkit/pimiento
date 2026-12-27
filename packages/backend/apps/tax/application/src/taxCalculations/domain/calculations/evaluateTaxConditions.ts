import { type TaxCondition } from '../../../taxConditions/domain/models/TaxCondition.js';
import { areAllTrue } from '../../../truths/domain/calculations/areAllTrue.js';
import { type Truth } from '../../../truths/domain/models/Truth.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { type TaxLine } from '../models/TaxLine.js';
import { type UnknownTaxFact } from '../models/UnknownTaxFact.js';
import { evaluateTaxCondition } from './evaluateTaxCondition.js';

export function evaluateTaxConditions(
  conditions: readonly TaxCondition[],
  line: TaxLine,
  context: TaxCalculationContext,
): Truth<UnknownTaxFact> {
  const truths: Truth<UnknownTaxFact>[] = [];

  for (const condition of conditions) {
    const truth: Truth<UnknownTaxFact> = evaluateTaxCondition(
      condition,
      line,
      context,
    );

    if (truth.isDecided && !truth.holds) {
      return truth;
    }

    truths.push(truth);
  }

  return areAllTrue(truths);
}

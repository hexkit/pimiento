import { isNullOr } from '../../../fields/domain/calculations/isNullOr.js';
import { isStorableText } from '../../../fields/domain/calculations/isStorableText.js';
import { isValidName } from '../../../fields/domain/calculations/isValidName.js';
import { type TaxRequirementStep } from '../models/TaxRequirementStep.js';

export function areValidTaxRequirementSteps(
  steps: readonly TaxRequirementStep[],
): boolean {
  return steps.every(
    (step: TaxRequirementStep): boolean =>
      isValidName(step.name) && isNullOr(step.instructions, isStorableText),
  );
}

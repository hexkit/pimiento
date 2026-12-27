import { type Prisma } from '../../../../generated/prisma/client.js';
import { type TaxRequirementStep } from '../../../domain/models/TaxRequirementStep.js';

export function buildTaxRequirementStepCreateInputs(
  storeId: string,
  taxRequirementId: string,
  steps: readonly TaxRequirementStep[],
): Prisma.TaxRequirementStepCreateManyInput[] {
  return steps.map(
    (
      step: TaxRequirementStep,
      position: number,
    ): Prisma.TaxRequirementStepCreateManyInput => ({
      actor: step.actor,
      instructions: step.instructions,
      name: step.name,
      position,
      store_id: storeId,
      tax_requirement_id: taxRequirementId,
    }),
  );
}

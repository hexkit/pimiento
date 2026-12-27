import { TaxClassNotFoundError } from '../../../taxClasses/application/models/TaxClassNotFoundError.js';
import { TaxRequirementNotFoundError } from '../../../taxRequirements/application/models/TaxRequirementNotFoundError.js';
import { type TaxRequirement } from '../../../taxRequirements/domain/models/TaxRequirement.js';
import { TaxRequirementScope } from '../../../taxRequirements/domain/models/TaxRequirementScope.js';
import { type TaxSchedule } from '../../../taxSchedules/domain/models/TaxSchedule.js';
import { type TaxableDelivery } from '../../domain/models/TaxableDelivery.js';
import { type TaxableOrder } from '../../domain/models/TaxableOrder.js';
import { TaxableOrderInvalidError } from '../../domain/models/TaxableOrderInvalidError.js';
import { type TaxableShippingCharge } from '../../domain/models/TaxableShippingCharge.js';

/** The records an order names exist, and are used as their scope says. */
export function checkTaxReferences(
  order: TaxableOrder,
  schedule: TaxSchedule,
): void {
  const lines: { taxClassId: string | null }[] = [
    ...order.items,
    ...order.deliveries.flatMap(
      ({ charges }: TaxableDelivery): readonly TaxableShippingCharge[] =>
        charges,
    ),
  ];

  if (
    lines.some(
      ({ taxClassId }: { taxClassId: string | null }): boolean =>
        taxClassId !== null && !schedule.taxClassIds.includes(taxClassId),
    )
  ) {
    throw new TaxClassNotFoundError();
  }

  for (const { lineIds, taxRequirementId } of order.requirementAnswers) {
    const taxRequirement: TaxRequirement | undefined =
      schedule.taxRequirements.find(
        ({ id }: TaxRequirement): boolean => id === taxRequirementId,
      );

    if (taxRequirement === undefined) {
      throw new TaxRequirementNotFoundError();
    }

    if (
      taxRequirement.scope === TaxRequirementScope.order &&
      lineIds.length > 0
    ) {
      throw new TaxableOrderInvalidError();
    }
  }
}

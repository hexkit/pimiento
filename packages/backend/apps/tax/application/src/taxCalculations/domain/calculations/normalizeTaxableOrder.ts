import { type TaxableDelivery } from '../models/TaxableDelivery.js';
import { type TaxableItem } from '../models/TaxableItem.js';
import { type TaxableOrder } from '../models/TaxableOrder.js';
import { type TaxableShippingCharge } from '../models/TaxableShippingCharge.js';
import { type TaxRequirementAnswer } from '../models/TaxRequirementAnswer.js';

function normalizeTaxClass<TLine extends { taxClassId: string | null }>(
  line: TLine,
): TLine {
  return { ...line, taxClassId: line.taxClassId?.toLowerCase() ?? null };
}

/** The identifiers of stored records in lower case, as they are stored. */
export function normalizeTaxableOrder(order: TaxableOrder): TaxableOrder {
  return {
    ...order,
    deliveries: order.deliveries.map(
      (delivery: TaxableDelivery): TaxableDelivery => ({
        ...delivery,
        charges: delivery.charges.map(normalizeTaxClass<TaxableShippingCharge>),
      }),
    ),
    items: order.items.map(normalizeTaxClass<TaxableItem>),
    requirementAnswers: order.requirementAnswers.map(
      (answer: TaxRequirementAnswer): TaxRequirementAnswer => ({
        ...answer,
        taxRequirementId: answer.taxRequirementId.toLowerCase(),
      }),
    ),
  };
}

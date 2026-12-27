import { isValidDecimal } from '../../../decimals/domain/calculations/isValidDecimal.js';
import { isCalendarDate } from '../../../fields/domain/calculations/isCalendarDate.js';
import { isCurrencyCode } from '../../../fields/domain/calculations/isCurrencyCode.js';
import { isFilledText } from '../../../fields/domain/calculations/isFilledText.js';
import { isNullOr } from '../../../fields/domain/calculations/isNullOr.js';
import { TaxSupplyKind } from '../../../taxConditions/domain/models/TaxSupplyKind.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type TaxableDelivery } from '../models/TaxableDelivery.js';
import { type TaxableItem } from '../models/TaxableItem.js';
import { type TaxableOrder } from '../models/TaxableOrder.js';
import { type TaxableShippingCharge } from '../models/TaxableShippingCharge.js';
import { type TaxAttributes } from '../models/TaxAttributes.js';
import { type TaxAttributeValue } from '../models/TaxAttributeValue.js';
import { TaxAttributeValueType } from '../models/TaxAttributeValueType.js';
import { type TaxRequirementAnswer } from '../models/TaxRequirementAnswer.js';
import { isValidTaxAddress } from './isValidTaxAddress.js';
import { serializeValue } from './serializeValue.js';

const MAXIMUM_CURRENCY_DECIMALS: number = 8;

function areUnique(values: readonly string[]): boolean {
  return new Set(values).size === values.length;
}

function areValidAttributes(attributes: TaxAttributes): boolean {
  return [...attributes].every(
    ([key, attribute]: [string, TaxAttributeValue]): boolean =>
      isFilledText(key) &&
      (attribute.type !== TaxAttributeValueType.number ||
        isValidDecimal(attribute.value)),
  );
}

function isValidLine(
  { amount, attributes, id, taxClassId }: TaxableItem | TaxableShippingCharge,
  currencyDecimals: number,
): boolean {
  return (
    isFilledText(id) &&
    isValidDecimal(amount) &&
    amount.decimals <= currencyDecimals &&
    isNullOr(taxClassId, isUuid) &&
    areValidAttributes(attributes)
  );
}

function isValidItem(
  { quantity, supply }: TaxableItem,
  deliveryIds: readonly string[],
): boolean {
  return (
    isValidDecimal(quantity) &&
    quantity.value > 0n &&
    (supply.type !== TaxSupplyKind.delivery ||
      deliveryIds.includes(supply.deliveryId)) &&
    (supply.type !== TaxSupplyKind.onSite || isValidTaxAddress(supply.address))
  );
}

function isValidDelivery({
  destination,
  id,
  origin,
}: TaxableDelivery): boolean {
  return (
    isFilledText(id) &&
    isValidTaxAddress(destination) &&
    isValidTaxAddress(origin)
  );
}

/** Each tax requirement has one answer at most for each line. */
function areValidAnswers(
  requirementAnswers: readonly TaxRequirementAnswer[],
  lineIds: readonly string[],
): boolean {
  return (
    requirementAnswers.every(
      (answer: TaxRequirementAnswer): boolean =>
        isUuid(answer.taxRequirementId) &&
        answer.lineIds.every((lineId: string): boolean =>
          lineIds.includes(lineId),
        ),
    ) &&
    areUnique(
      requirementAnswers.flatMap((answer: TaxRequirementAnswer): string[] =>
        (answer.lineIds.length === 0 ? lineIds : answer.lineIds).map(
          (lineId: string): string =>
            serializeValue([answer.taxRequirementId.toLowerCase(), lineId]),
        ),
      ),
    )
  );
}

export function isValidTaxableOrder(order: TaxableOrder): boolean {
  const { buyer, currencyDecimals, deliveries, items }: TaxableOrder = order;
  const deliveryIds: string[] = deliveries.map(
    ({ id }: TaxableDelivery): string => id,
  );
  const lines: (TaxableItem | TaxableShippingCharge)[] = [
    ...items,
    ...deliveries.flatMap(
      ({ charges }: TaxableDelivery): readonly TaxableShippingCharge[] =>
        charges,
    ),
  ];
  const lineIds: string[] = lines.map(
    ({ id }: TaxableItem | TaxableShippingCharge): string => id,
  );

  return (
    isCurrencyCode(order.currencyCode) &&
    Number.isInteger(currencyDecimals) &&
    currencyDecimals >= 0 &&
    currencyDecimals <= MAXIMUM_CURRENCY_DECIMALS &&
    isCalendarDate(order.taxableOn) &&
    isValidTaxAddress(order.sellerAddress) &&
    isValidTaxAddress(buyer.address) &&
    areValidAttributes(buyer.attributes) &&
    items.length > 0 &&
    areUnique(deliveryIds) &&
    deliveries.every(isValidDelivery) &&
    areUnique(lineIds) &&
    lines.every((line: TaxableItem | TaxableShippingCharge): boolean =>
      isValidLine(line, currencyDecimals),
    ) &&
    items.every((item: TaxableItem): boolean =>
      isValidItem(item, deliveryIds),
    ) &&
    areValidAnswers(order.requirementAnswers, lineIds)
  );
}

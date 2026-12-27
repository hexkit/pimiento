import {
  type TaxBuyer,
  type TaxItemSupply,
  type TaxRequirementAnswer,
  TaxSupplyKind,
  type TaxableDelivery,
  type TaxableItem,
  type TaxableOrder,
  type TaxableShippingCharge,
} from '@pimiento/backend-tax-application';
import {
  type CalculateTaxesRequest,
  TaxBuyerKind as TaxBuyerKindMessage,
  type TaxBuyer as TaxBuyerMessage,
  type TaxRequirementAnswer as TaxRequirementAnswerMessage,
  type TaxableDelivery as TaxableDeliveryMessage,
  type TaxableItem as TaxableItemMessage,
  type TaxableShippingCharge as TaxableShippingChargeMessage,
} from '@pimiento/backend-tax-grpc';

import { readEnumMessage } from '../../../../messages/adapter/grpc/calculations/readEnumMessage.js';
import { requireField } from '../../../../messages/adapter/grpc/calculations/requireField.js';
import { TAX_BUYER_KIND_MESSAGES } from '../../../../taxConditions/adapter/grpc/data/taxBuyerKindMessages.js';
import { readTaxAddress } from './readTaxAddress.js';
import { readTaxAttributes } from './readTaxAttributes.js';

function readTaxBuyer(message: TaxBuyerMessage | undefined): TaxBuyer {
  const kind: TaxBuyerKindMessage =
    message?.kind ?? TaxBuyerKindMessage.TAX_BUYER_KIND_UNSPECIFIED;

  return {
    address: readTaxAddress(message?.address),
    attributes: readTaxAttributes(message?.attributes ?? {}),
    kind:
      kind === TaxBuyerKindMessage.TAX_BUYER_KIND_UNSPECIFIED
        ? null
        : readEnumMessage(TAX_BUYER_KIND_MESSAGES, kind),
  };
}

function readTaxItemSupply(message: TaxableItemMessage): TaxItemSupply {
  const supply: NonNullable<TaxableItemMessage['supply']> = requireField(
    message.supply,
  );

  switch (supply.$case) {
    case 'deliveryId':
      return { deliveryId: supply.deliveryId, type: TaxSupplyKind.delivery };
    case 'onSite':
      return {
        address: readTaxAddress(supply.onSite.address),
        type: TaxSupplyKind.onSite,
      };
    case 'remote':
      return { type: TaxSupplyKind.remote };
  }
}

function readTaxableItem(message: TaxableItemMessage): TaxableItem {
  return {
    amount: requireField(message.amount),
    amountIncludesTax: message.amountIncludesTax,
    attributes: readTaxAttributes(message.attributes),
    id: message.id,
    quantity: requireField(message.quantity),
    supply: readTaxItemSupply(message),
    taxClassId: message.taxClassId ?? null,
  };
}

function readTaxableShippingCharge(
  message: TaxableShippingChargeMessage,
): TaxableShippingCharge {
  return {
    amount: requireField(message.amount),
    amountIncludesTax: message.amountIncludesTax,
    attributes: readTaxAttributes(message.attributes),
    id: message.id,
    taxClassId: message.taxClassId ?? null,
  };
}

function readTaxableDelivery(message: TaxableDeliveryMessage): TaxableDelivery {
  return {
    charges: message.charges.map(readTaxableShippingCharge),
    destination: readTaxAddress(message.destination),
    id: message.id,
    origin: readTaxAddress(message.origin),
  };
}

export function readTaxableOrder(message: CalculateTaxesRequest): TaxableOrder {
  return {
    buyer: readTaxBuyer(message.buyer),
    currencyCode: message.currencyCode,
    currencyDecimals: message.currencyDecimals,
    deliveries: message.deliveries.map(readTaxableDelivery),
    items: message.items.map(readTaxableItem),
    requirementAnswers: message.requirementAnswers.map(
      (answer: TaxRequirementAnswerMessage): TaxRequirementAnswer => ({
        isMet: answer.met,
        lineIds: answer.lineIds,
        taxRequirementId: answer.taxRequirementId,
      }),
    ),
    sellerAddress: readTaxAddress(message.sellerAddress),
    taxableOn: message.taxableOn,
  };
}

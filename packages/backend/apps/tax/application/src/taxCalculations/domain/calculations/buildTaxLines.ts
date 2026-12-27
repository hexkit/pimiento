import { TaxPlace } from '../../../taxConditions/domain/models/TaxPlace.js';
import { TaxSupplyKind } from '../../../taxConditions/domain/models/TaxSupplyKind.js';
import { type TaxAddress } from '../../../taxZones/domain/models/TaxAddress.js';
import { ONE_FRACTION } from '../data/oneFraction.js';
import { type TaxableDelivery } from '../models/TaxableDelivery.js';
import { type TaxableItem } from '../models/TaxableItem.js';
import { type TaxableOrder } from '../models/TaxableOrder.js';
import { TaxableOrderInvalidError } from '../models/TaxableOrderInvalidError.js';
import { type TaxableShippingCharge } from '../models/TaxableShippingCharge.js';
import { type TaxLine } from '../models/TaxLine.js';
import { TaxLineType } from '../models/TaxLineType.js';
import { buildFractionFromDecimal } from './buildFractionFromDecimal.js';

function buildAddressByPlace(
  order: TaxableOrder,
  origin: TaxAddress,
  destination: TaxAddress,
): Record<TaxPlace, TaxAddress> {
  return {
    [TaxPlace.buyer]: order.buyer.address,
    [TaxPlace.destination]: destination,
    [TaxPlace.origin]: origin,
    [TaxPlace.seller]: order.sellerAddress,
  };
}

function findDelivery(
  order: TaxableOrder,
  deliveryId: string,
): TaxableDelivery {
  const delivery: TaxableDelivery | undefined = order.deliveries.find(
    ({ id }: TaxableDelivery): boolean => id === deliveryId,
  );

  if (delivery === undefined) {
    throw new TaxableOrderInvalidError();
  }

  return delivery;
}

function buildItemAddresses(
  order: TaxableOrder,
  { supply }: TaxableItem,
): Record<TaxPlace, TaxAddress> {
  switch (supply.type) {
    case TaxSupplyKind.delivery: {
      const delivery: TaxableDelivery = findDelivery(order, supply.deliveryId);

      return buildAddressByPlace(order, delivery.origin, delivery.destination);
    }
    case TaxSupplyKind.onSite:
      return buildAddressByPlace(order, supply.address, supply.address);
    case TaxSupplyKind.remote:
      return buildAddressByPlace(
        order,
        order.sellerAddress,
        order.buyer.address,
      );
  }
}

function buildItemLine(order: TaxableOrder, item: TaxableItem): TaxLine {
  return {
    addressByPlace: buildItemAddresses(order, item),
    amount: buildFractionFromDecimal(item.amount),
    amountIncludesTax: item.amountIncludesTax,
    attributes: item.attributes,
    followedItems: [],
    id: item.id,
    quantity: buildFractionFromDecimal(item.quantity),
    supplyKind: item.supply.type,
    taxClassId: item.taxClassId,
    type: TaxLineType.item,
  };
}

function buildFollowedItems(
  order: TaxableOrder,
  delivery: TaxableDelivery,
): TaxLine[] {
  return order.items
    .filter(
      ({ amount, supply }: TaxableItem): boolean =>
        supply.type === TaxSupplyKind.delivery &&
        supply.deliveryId === delivery.id &&
        amount.value > 0n,
    )
    .map((item: TaxableItem): TaxLine => buildItemLine(order, item));
}

function buildShippingChargeLines(
  order: TaxableOrder,
  delivery: TaxableDelivery,
): TaxLine[] {
  const followedItems: TaxLine[] = buildFollowedItems(order, delivery);

  return delivery.charges.map((charge: TaxableShippingCharge): TaxLine => ({
    addressByPlace: buildAddressByPlace(
      order,
      delivery.origin,
      delivery.destination,
    ),
    amount: buildFractionFromDecimal(charge.amount),
    amountIncludesTax: charge.amountIncludesTax,
    attributes: charge.attributes,
    followedItems,
    id: charge.id,
    quantity: ONE_FRACTION,
    supplyKind: TaxSupplyKind.delivery,
    taxClassId: charge.taxClassId,
    type: TaxLineType.shippingCharge,
  }));
}

export function buildTaxLines(order: TaxableOrder): TaxLine[] {
  return [
    ...order.items.map((item: TaxableItem): TaxLine =>
      buildItemLine(order, item),
    ),
    ...order.deliveries.flatMap((delivery: TaxableDelivery): TaxLine[] =>
      buildShippingChargeLines(order, delivery),
    ),
  ];
}

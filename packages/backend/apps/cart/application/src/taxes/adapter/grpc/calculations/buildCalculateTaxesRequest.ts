import { isIso3166CountryCode } from '@pimiento/backend-iso-3166';
import {
  type CalculateTaxesRequest,
  type TaxableDelivery,
  type TaxableItem as TaxableItemMessage,
  type TaxAddress as TaxAddressMessage,
  TaxBuyerKind,
  type TaxRequirementAnswer,
} from '@pimiento/backend-tax-grpc';

import { type TaxableItem } from '../../../domain/models/TaxableItem.js';
import { type TaxableOrder } from '../../../domain/models/TaxableOrder.js';
import { type TaxableShippingMethod } from '../../../domain/models/TaxableShippingMethod.js';
import { type TaxAddress } from '../../../domain/models/TaxAddress.js';

function buildAddress(address: TaxAddress): TaxAddressMessage {
  return {
    city: address.city ?? undefined,
    countryCode: address.countryCode,
    postalCode: address.postalCode ?? undefined,
    provinceCode: address.provinceCode ?? undefined,
  };
}

/**
 * A stock location whose address nobody has written yet has a country code that
 * ISO 3166-1 never assigns. The tax service refuses such a code, and asks for
 * the origin only when the taxes depend on it.
 */
function buildOrigin(origin: TaxAddress): TaxAddressMessage {
  return isIso3166CountryCode(origin.countryCode) ? buildAddress(origin) : {};
}

/** Its charge has no tax class, so the rules for everything apply to it. */
function buildDelivery(
  { amount, id, origin }: TaxableShippingMethod,
  { destination, pricesIncludeTax }: TaxableOrder,
): TaxableDelivery {
  return {
    charges: [
      {
        amount,
        amountIncludesTax: pricesIncludeTax,
        attributes: {},
        id,
        taxClassId: undefined,
      },
    ],
    destination: buildAddress(destination),
    id,
    origin: buildOrigin(origin),
  };
}

function buildItem(
  item: TaxableItem,
  { pricesIncludeTax }: TaxableOrder,
): TaxableItemMessage {
  return {
    amount: item.amount,
    amountIncludesTax: pricesIncludeTax,
    attributes: {},
    id: item.id,
    quantity: { decimals: 0, value: BigInt(item.quantity) },
    supply: { $case: 'deliveryId', deliveryId: item.shippingMethodId },
    taxClassId: item.taxClassId ?? undefined,
  };
}

export function buildCalculateTaxesRequest(
  order: TaxableOrder,
  unmetTaxRequirementIds: readonly string[],
): CalculateTaxesRequest {
  return {
    buyer: {
      address: buildAddress(order.buyerAddress),
      attributes: {},
      kind: TaxBuyerKind.TAX_BUYER_KIND_CONSUMER,
    },
    currencyCode: order.currency.code,
    currencyDecimals: order.currency.decimalDigits,
    deliveries: order.shippingMethods.map(
      (shippingMethod: TaxableShippingMethod): TaxableDelivery =>
        buildDelivery(shippingMethod, order),
    ),
    items: order.items.map((item: TaxableItem): TaxableItemMessage =>
      buildItem(item, order),
    ),
    requirementAnswers: unmetTaxRequirementIds.map(
      (taxRequirementId: string): TaxRequirementAnswer => ({
        lineIds: [],
        met: false,
        taxRequirementId,
      }),
    ),
    sellerAddress: undefined,
    storeId: order.storeId,
    taxableOn: order.taxedOn,
  };
}

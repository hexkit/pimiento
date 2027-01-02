import {
  type CartAddress as PrismaCartAddress,
  type CartAddressType,
  type CartItem as PrismaCartItem,
  type CartShippingMethod as PrismaCartShippingMethod,
  type CartTaxLine as PrismaCartTaxLine,
} from '../../../../generated/prisma/client.js';
import { TaxEffect } from '../../../../taxes/domain/models/TaxEffect.js';
import { type TaxLine } from '../../../../taxes/domain/models/TaxLine.js';
import { UntaxedCategory } from '../../../../taxes/domain/models/UntaxedCategory.js';
import { buildUtcDate } from '../../../application/calculations/buildUtcDate.js';
import { type Cart } from '../../../domain/models/Cart.js';
import { type CartAddress } from '../../../domain/models/CartAddress.js';
import { type CartItem } from '../../../domain/models/CartItem.js';
import { type CartShippingMethod } from '../../../domain/models/CartShippingMethod.js';
import { type MoneyAmount } from '../../../domain/models/MoneyAmount.js';
import { type CartWithRelations } from '../models/CartWithRelations.js';

function buildAmount(
  value: bigint | null,
  decimals: number | null,
): MoneyAmount | null {
  return value === null || decimals === null ? null : { decimals, value };
}

function findAddress(
  addresses: readonly PrismaCartAddress[],
  type: CartAddressType,
): CartAddress | null {
  const address: PrismaCartAddress | undefined = addresses.find(
    (cartAddress: PrismaCartAddress): boolean => cartAddress.type === type,
  );

  return address === undefined
    ? null
    : {
        address1: address.address_1,
        address2: address.address_2,
        city: address.city,
        company: address.company,
        countryCode: address.country_code,
        firstName: address.first_name,
        lastName: address.last_name,
        phone: address.phone,
        postalCode: address.postal_code,
        provinceCode: address.province_code,
      };
}

function buildItem(item: PrismaCartItem): CartItem {
  return {
    id: item.id,
    productId: item.product_id,
    productTitle: item.product_title,
    productVariantId: item.product_variant_id,
    quantity: item.quantity,
    shippingProfileId: item.shipping_profile_id,
    sku: item.sku,
    thumbnail: item.thumbnail,
    unitPrice: buildAmount(item.unit_price_value, item.unit_price_decimals),
    variantTitle: item.variant_title,
  };
}

function buildShippingMethod(
  shippingMethod: PrismaCartShippingMethod,
): CartShippingMethod {
  return {
    amount: buildAmount(
      shippingMethod.amount_value,
      shippingMethod.amount_decimals,
    ),
    id: shippingMethod.id,
    name: shippingMethod.name,
    originAddress:
      shippingMethod.origin_country_code === null
        ? null
        : {
            city: shippingMethod.origin_city,
            countryCode: shippingMethod.origin_country_code,
            postalCode: shippingMethod.origin_postal_code,
            provinceCode: shippingMethod.origin_province_code,
          },
    shippingOptionId: shippingMethod.shipping_option_id,
    shippingProfileId: shippingMethod.shipping_profile_id,
    stockLocationId: shippingMethod.stock_location_id,
  };
}

function buildTaxLine(taxLine: PrismaCartTaxLine): TaxLine {
  return {
    amount: { decimals: taxLine.amount_decimals, value: taxLine.amount_value },
    effect: TaxEffect[taxLine.effect],
    isIncluded: taxLine.is_included,
    itemId: taxLine.cart_item_id,
    name: taxLine.name,
    rate: buildAmount(taxLine.rate_value, taxLine.rate_decimals),
    shippingMethodId: taxLine.cart_shipping_method_id,
    taxableAmount: {
      decimals: taxLine.amount_decimals,
      value: taxLine.taxable_amount_value,
    },
    taxId: taxLine.tax_id,
    taxRuleId: taxLine.tax_rule_id,
    untaxed:
      taxLine.untaxed_category === null
        ? null
        : {
            category: UntaxedCategory[taxLine.untaxed_category],
            reason: taxLine.untaxed_reason,
            reasonCode: taxLine.untaxed_reason_code,
          },
  };
}

export function buildCart(cart: CartWithRelations): Cart {
  return {
    billingAddress: findAddress(cart.addresses, 'billing'),
    completedAt: cart.completed_at,
    countryCode: cart.country_code,
    createdAt: cart.created_at,
    currency:
      cart.currency_code === null || cart.currency_digits === null
        ? null
        : { code: cart.currency_code, decimalDigits: cart.currency_digits },
    id: cart.id,
    items: cart.items.map(buildItem),
    pricesIncludeTax: cart.prices_include_tax,
    shippingAddress: findAddress(cart.addresses, 'shipping'),
    shippingMethods: cart.shippingMethods.map(buildShippingMethod),
    storeId: cart.store_id,
    taxedOn: cart.taxed_on === null ? null : buildUtcDate(cart.taxed_on),
    taxLines:
      cart.completed_at === null ? null : cart.taxLines.map(buildTaxLine),
    total: buildAmount(cart.total_value, cart.currency_digits),
    updatedAt: cart.updated_at,
    userId: cart.user_id,
    version: cart.version,
  };
}

import {
  type CartAddress as PrismaCartAddress,
  type CartAddressType,
  type CartItem as PrismaCartItem,
  type CartShippingMethod as PrismaCartShippingMethod,
} from '../../../../generated/prisma/client.js';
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
    shippingOptionId: shippingMethod.shipping_option_id,
    shippingProfileId: shippingMethod.shipping_profile_id,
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
    shippingAddress: findAddress(cart.addresses, 'shipping'),
    shippingMethods: cart.shippingMethods.map(buildShippingMethod),
    storeId: cart.store_id,
    updatedAt: cart.updated_at,
    userId: cart.user_id,
    version: cart.version,
  };
}

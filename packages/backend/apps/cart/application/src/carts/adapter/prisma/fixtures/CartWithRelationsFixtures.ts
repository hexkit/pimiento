import { type CartAddressType } from '../../../../generated/prisma/client.js';
import { type TaxLine } from '../../../../taxes/domain/models/TaxLine.js';
import { CartAddressFixtures } from '../../../application/fixtures/CartAddressFixtures.js';
import { CartFixtures } from '../../../application/fixtures/CartFixtures.js';
import { type Cart } from '../../../domain/models/Cart.js';
import { type CartItem } from '../../../domain/models/CartItem.js';
import { type CartShippingMethod } from '../../../domain/models/CartShippingMethod.js';
import { type CartWithRelations } from '../models/CartWithRelations.js';

export class CartWithRelationsFixtures {
  public static get any(): CartWithRelations {
    return CartWithRelationsFixtures.#build(CartFixtures.any, 'shipping');
  }

  public static get withCompletedAt(): CartWithRelations {
    return CartWithRelationsFixtures.#build(
      CartFixtures.withCompletedAt,
      'billing',
    );
  }

  static #build(cart: Cart, addressType: CartAddressType): CartWithRelations {
    const timestamps: { created_at: Date; updated_at: Date } = {
      created_at: cart.createdAt,
      updated_at: cart.updatedAt,
    };

    return {
      ...timestamps,
      addresses: [
        {
          ...timestamps,
          address_1: CartAddressFixtures.any.address1,
          address_2: CartAddressFixtures.any.address2,
          cart_id: cart.id,
          city: CartAddressFixtures.any.city,
          company: CartAddressFixtures.any.company,
          country_code: CartAddressFixtures.any.countryCode,
          first_name: CartAddressFixtures.any.firstName,
          id: 'address',
          last_name: CartAddressFixtures.any.lastName,
          phone: CartAddressFixtures.any.phone,
          postal_code: CartAddressFixtures.any.postalCode,
          province_code: CartAddressFixtures.any.provinceCode,
          type: addressType,
        },
      ],
      completed_at: cart.completedAt,
      country_code: cart.countryCode,
      currency_code: cart.currency?.code ?? null,
      currency_digits: cart.currency?.decimalDigits ?? null,
      id: cart.id,
      items: cart.items.map(
        (item: CartItem): CartWithRelations['items'][number] => ({
          ...timestamps,
          cart_id: cart.id,
          id: item.id,
          product_id: item.productId,
          product_title: item.productTitle,
          product_variant_id: item.productVariantId,
          quantity: item.quantity,
          shipping_profile_id: item.shippingProfileId,
          sku: item.sku,
          thumbnail: item.thumbnail,
          unit_price_decimals: item.unitPrice?.decimals ?? null,
          unit_price_value: item.unitPrice?.value ?? null,
          variant_title: item.variantTitle,
        }),
      ),
      prices_include_tax: cart.pricesIncludeTax,
      shippingMethods: cart.shippingMethods.map(
        (
          shippingMethod: CartShippingMethod,
        ): CartWithRelations['shippingMethods'][number] => ({
          ...timestamps,
          amount_decimals: shippingMethod.amount?.decimals ?? null,
          amount_value: shippingMethod.amount?.value ?? null,
          cart_id: cart.id,
          id: shippingMethod.id,
          name: shippingMethod.name,
          origin_city: shippingMethod.originAddress?.city ?? null,
          origin_country_code:
            shippingMethod.originAddress?.countryCode ?? null,
          origin_postal_code: shippingMethod.originAddress?.postalCode ?? null,
          origin_province_code:
            shippingMethod.originAddress?.provinceCode ?? null,
          shipping_option_id: shippingMethod.shippingOptionId,
          shipping_profile_id: shippingMethod.shippingProfileId,
          stock_location_id: shippingMethod.stockLocationId,
        }),
      ),
      store_id: cart.storeId,
      taxed_on: cart.taxedOn === null ? null : new Date(cart.taxedOn),
      taxLines: (cart.taxLines ?? []).map(
        (
          taxLine: TaxLine,
          index: number,
        ): CartWithRelations['taxLines'][number] => ({
          amount_decimals: taxLine.amount.decimals,
          amount_value: taxLine.amount.value,
          cart_id: cart.id,
          cart_item_id: taxLine.itemId,
          cart_shipping_method_id: taxLine.shippingMethodId,
          effect: taxLine.effect,
          id: `taxLine${String(index)}`,
          is_included: taxLine.isIncluded,
          name: taxLine.name,
          rate_decimals: taxLine.rate?.decimals ?? null,
          rate_value: taxLine.rate?.value ?? null,
          tax_id: taxLine.taxId,
          tax_rule_id: taxLine.taxRuleId,
          taxable_amount_value: taxLine.taxableAmount.value,
          untaxed_category: taxLine.untaxed?.category ?? null,
          untaxed_reason: taxLine.untaxed?.reason ?? null,
          untaxed_reason_code: taxLine.untaxed?.reasonCode ?? null,
        }),
      ),
      total_value: cart.total?.value ?? null,
      user_id: cart.userId,
      version: cart.version,
    };
  }
}

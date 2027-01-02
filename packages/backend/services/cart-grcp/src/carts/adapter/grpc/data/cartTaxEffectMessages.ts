import { TaxEffect } from '@pimiento/backend-cart-application';
import { CartTaxEffect } from '@pimiento/backend-cart-grpc';

export const CART_TAX_EFFECT_MESSAGES: Readonly<
  Record<TaxEffect, CartTaxEffect>
> = {
  [TaxEffect.charge]: CartTaxEffect.CART_TAX_EFFECT_CHARGE,
  [TaxEffect.report]: CartTaxEffect.CART_TAX_EFFECT_REPORT,
  [TaxEffect.withhold]: CartTaxEffect.CART_TAX_EFFECT_WITHHOLD,
};

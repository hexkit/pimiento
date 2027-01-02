import {
  type CartTax,
  CartTaxEffect,
  type CartTaxes,
  type CartTaxRate,
} from '@pimiento/backend-cart-grpc';
import {
  type CartMoney as HttpCartMoney,
  type CartTax as HttpCartTax,
  type CartTaxEffect as HttpCartTaxEffect,
} from '@pimiento/backend-http';

import { buildHttpCartMoney } from './buildHttpCartMoney.js';

/** Null for an effect that changes no amount. */
function buildHttpCartTaxEffect(
  effect: CartTaxEffect,
): HttpCartTaxEffect | null {
  switch (effect) {
    case CartTaxEffect.CART_TAX_EFFECT_CHARGE:
      return 'charge';
    case CartTaxEffect.CART_TAX_EFFECT_REPORT:
      return null;
    case CartTaxEffect.CART_TAX_EFFECT_WITHHOLD:
      return 'withhold';
    case CartTaxEffect.CART_TAX_EFFECT_UNSPECIFIED:
    case CartTaxEffect.UNRECOGNIZED:
      throw new Error(
        `The cart service answered with the cart tax effect ${effect}`,
      );
  }
}

function buildHttpCartTaxRate(tax: CartTax): HttpCartTax['rate'] {
  if (tax.treatment?.$case !== 'rate') {
    return null;
  }

  const rate: CartTaxRate = tax.treatment.rate;

  return { decimals: rate.decimals, value: Number(rate.value) };
}

function buildHttpCartTax(
  tax: CartTax,
  effect: HttpCartTaxEffect,
): HttpCartTax {
  const amount: HttpCartMoney | null = buildHttpCartMoney(tax.amount);
  const taxableAmount: HttpCartMoney | null = buildHttpCartMoney(
    tax.taxableAmount,
  );

  if (amount === null || taxableAmount === null) {
    throw new Error('The cart service answered with a tax without an amount');
  }

  return {
    amount,
    effect,
    isIncluded: tax.included,
    name: tax.name,
    rate: buildHttpCartTaxRate(tax),
    taxableAmount,
    taxId: tax.taxId,
  };
}

/** Leaves out the taxes that change no amount. */
export function buildHttpCartTaxes(
  taxes: CartTaxes | undefined,
): HttpCartTax[] | null {
  if (taxes === undefined) {
    return null;
  }

  return taxes.taxes.flatMap((tax: CartTax): HttpCartTax[] => {
    const effect: HttpCartTaxEffect | null = buildHttpCartTaxEffect(tax.effect);

    return effect === null || tax.amount?.value === 0n
      ? []
      : [buildHttpCartTax(tax, effect)];
  });
}

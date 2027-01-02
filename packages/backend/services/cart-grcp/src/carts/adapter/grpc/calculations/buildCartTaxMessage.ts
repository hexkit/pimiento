import {
  type Currency,
  type Tax,
  type UntaxedTreatment,
} from '@pimiento/backend-cart-application';
import {
  type CartTax as CartTaxMessage,
  type CartUntaxedTreatment as CartUntaxedTreatmentMessage,
} from '@pimiento/backend-cart-grpc';

import { CART_TAX_EFFECT_MESSAGES } from '../data/cartTaxEffectMessages.js';
import { CART_UNTAXED_CATEGORY_MESSAGES } from '../data/cartUntaxedCategoryMessages.js';
import { buildCartMoneyMessage } from './buildCartMoneyMessage.js';

function buildUntaxedTreatmentMessage(
  untaxed: UntaxedTreatment,
): CartUntaxedTreatmentMessage {
  return {
    category: CART_UNTAXED_CATEGORY_MESSAGES[untaxed.category],
    reason: untaxed.reason ?? undefined,
    reasonCode: untaxed.reasonCode ?? undefined,
  };
}

function buildTreatmentMessage(tax: Tax): CartTaxMessage['treatment'] {
  if (tax.rate !== null) {
    return {
      $case: 'rate',
      rate: { decimals: tax.rate.decimals, value: tax.rate.value },
    };
  }

  return tax.untaxed === null
    ? undefined
    : {
        $case: 'untaxed',
        untaxed: buildUntaxedTreatmentMessage(tax.untaxed),
      };
}

export function buildCartTaxMessage(
  tax: Tax,
  currency: Currency | null,
): CartTaxMessage {
  return {
    amount: buildCartMoneyMessage(tax.amount, currency),
    effect: CART_TAX_EFFECT_MESSAGES[tax.effect],
    included: tax.isIncluded,
    name: tax.name,
    taxableAmount: buildCartMoneyMessage(tax.taxableAmount, currency),
    taxId: tax.taxId,
    treatment: buildTreatmentMessage(tax),
  };
}

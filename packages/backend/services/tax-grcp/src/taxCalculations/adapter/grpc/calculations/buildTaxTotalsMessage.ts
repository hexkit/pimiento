import {
  type TaxSubtotal,
  type TaxTotals,
} from '@pimiento/backend-tax-application';
import {
  type TaxSubtotal as TaxSubtotalMessage,
  type TaxTotals as TaxTotalsMessage,
} from '@pimiento/backend-tax-grpc';

import { TAX_EFFECT_MESSAGES } from '../../../../taxes/adapter/grpc/data/taxEffectMessages.js';
import { buildAppliedTaxTreatmentMessage } from './buildAppliedTaxTreatmentMessage.js';

export function buildTaxTotalsMessage(totals: TaxTotals): TaxTotalsMessage {
  return {
    grossAmount: totals.grossAmount,
    netAmount: totals.netAmount,
    payableAmount: totals.payableAmount,
    subtotals: totals.subtotals.map(
      (subtotal: TaxSubtotal): TaxSubtotalMessage => ({
        amount: subtotal.amount,
        effect: TAX_EFFECT_MESSAGES[subtotal.effect],
        taxableAmount: subtotal.taxableAmount,
        taxId: subtotal.taxId,
        taxName: subtotal.taxName,
        treatment: buildAppliedTaxTreatmentMessage(subtotal.treatment),
      }),
    ),
    withheldAmount: totals.withheldAmount,
  };
}

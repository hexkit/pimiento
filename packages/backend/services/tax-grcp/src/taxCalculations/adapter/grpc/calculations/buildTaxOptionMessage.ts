import {
  type AppliedTax,
  type TaxAssumption,
  type TaxNotice,
  type TaxOption,
  UnknownTaxFactType,
} from '@pimiento/backend-tax-application';
import {
  type AppliedTax as AppliedTaxMessage,
  type TaxAssumption as TaxAssumptionMessage,
  type TaxNotice as TaxNoticeMessage,
  type TaxOption as TaxOptionMessage,
} from '@pimiento/backend-tax-grpc';

import { TAX_BUYER_KIND_MESSAGES } from '../../../../taxConditions/adapter/grpc/data/taxBuyerKindMessages.js';
import { TAX_EFFECT_MESSAGES } from '../../../../taxes/adapter/grpc/data/taxEffectMessages.js';
import { TAX_NOTICE_MESSAGES } from '../data/taxNoticeMessages.js';
import { buildAppliedTaxTreatmentMessage } from './buildAppliedTaxTreatmentMessage.js';

function buildAssumptionValue(
  assumption: TaxAssumption,
): NonNullable<TaxAssumptionMessage['assumption']> {
  switch (assumption.type) {
    case UnknownTaxFactType.buyerKind:
      return {
        $case: 'buyerKind',
        buyerKind: TAX_BUYER_KIND_MESSAGES[assumption.buyerKind],
      };
    case UnknownTaxFactType.requirement:
      return {
        $case: 'requirement',
        requirement: {
          lineId: assumption.lineId ?? undefined,
          met: assumption.isMet,
          taxRequirementId: assumption.taxRequirementId,
        },
      };
  }
}

function buildAppliedTaxMessage(appliedTax: AppliedTax): AppliedTaxMessage {
  return {
    amount: appliedTax.amount,
    effect: TAX_EFFECT_MESSAGES[appliedTax.effect],
    included: appliedTax.isIncluded,
    taxableAmount: appliedTax.taxableAmount,
    taxId: appliedTax.taxId,
    taxName: appliedTax.taxName,
    taxRuleId: appliedTax.taxRuleId,
    treatment: buildAppliedTaxTreatmentMessage(appliedTax.treatment),
  };
}

export function buildTaxOptionMessage(option: TaxOption): TaxOptionMessage {
  return {
    assumptions: option.assumptions.map(
      (assumption: TaxAssumption): TaxAssumptionMessage => ({
        assumption: buildAssumptionValue(assumption),
      }),
    ),
    grossAmount: option.grossAmount,
    netAmount: option.netAmount,
    notices: option.notices.map(
      (notice: TaxNotice): TaxNoticeMessage => TAX_NOTICE_MESSAGES[notice],
    ),
    taxes: option.taxes.map(buildAppliedTaxMessage),
    withheldAmount: option.withheldAmount,
  };
}

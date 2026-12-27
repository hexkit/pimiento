import {
  type AppliedTaxTreatment,
  AppliedTaxTreatmentType,
} from '@pimiento/backend-tax-application';
import { type AppliedTax as AppliedTaxMessage } from '@pimiento/backend-tax-grpc';

import { buildUntaxedTreatmentMessage } from '../../../../taxRules/adapter/grpc/calculations/buildUntaxedTreatmentMessage.js';

export function buildAppliedTaxTreatmentMessage(
  treatment: AppliedTaxTreatment,
): AppliedTaxMessage['treatment'] {
  switch (treatment.type) {
    case AppliedTaxTreatmentType.fixed:
      return undefined;
    case AppliedTaxTreatmentType.rate:
      return { $case: 'rate', rate: treatment.rate };
    case AppliedTaxTreatmentType.untaxed:
      return {
        $case: 'untaxed',
        untaxed: buildUntaxedTreatmentMessage(treatment.untaxed),
      };
  }
}

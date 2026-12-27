import {
  type TaxTreatment,
  TaxTreatmentType,
} from '@pimiento/backend-tax-application';
import { type TaxTreatment as TaxTreatmentMessage } from '@pimiento/backend-tax-grpc';

import { readEnumMessage } from '../../../../messages/adapter/grpc/calculations/readEnumMessage.js';
import { requireField } from '../../../../messages/adapter/grpc/calculations/requireField.js';
import { UNTAXED_CATEGORY_MESSAGES } from '../data/untaxedCategoryMessages.js';
import { readTaxFormula } from './readTaxFormula.js';

export function readTaxTreatment(
  message: TaxTreatmentMessage | undefined,
): TaxTreatment {
  const treatment: NonNullable<TaxTreatmentMessage['treatment']> = requireField(
    message?.treatment,
  );

  switch (treatment.$case) {
    case 'followItems':
      return { type: TaxTreatmentType.followItems };
    case 'taxed':
      return {
        formula: readTaxFormula(treatment.taxed),
        type: TaxTreatmentType.taxed,
      };
    case 'untaxed':
      return {
        category: readEnumMessage(
          UNTAXED_CATEGORY_MESSAGES,
          treatment.untaxed.category,
        ),
        reason: treatment.untaxed.reason ?? null,
        reasonCode: treatment.untaxed.reasonCode ?? null,
        type: TaxTreatmentType.untaxed,
      };
  }
}

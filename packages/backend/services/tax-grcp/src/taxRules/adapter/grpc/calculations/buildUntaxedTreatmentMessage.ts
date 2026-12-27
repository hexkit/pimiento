import { type UntaxedTreatment } from '@pimiento/backend-tax-application';
import { type UntaxedTreatment as UntaxedTreatmentMessage } from '@pimiento/backend-tax-grpc';

import { UNTAXED_CATEGORY_MESSAGES } from '../data/untaxedCategoryMessages.js';

export function buildUntaxedTreatmentMessage(
  untaxed: UntaxedTreatment,
): UntaxedTreatmentMessage {
  return {
    category: UNTAXED_CATEGORY_MESSAGES[untaxed.category],
    reason: untaxed.reason ?? undefined,
    reasonCode: untaxed.reasonCode ?? undefined,
  };
}

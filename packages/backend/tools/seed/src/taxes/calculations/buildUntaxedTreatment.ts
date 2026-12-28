import {
  type TaxTreatment,
  type UntaxedCategory,
} from '@pimiento/backend-tax-grpc';

export function buildUntaxedTreatment(
  category: UntaxedCategory,
  reason: string,
  reasonCode?: string,
): TaxTreatment {
  return {
    treatment: {
      $case: 'untaxed',
      untaxed: { category, reason, reasonCode },
    },
  };
}

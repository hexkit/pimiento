import { type TaxTreatment } from '@pimiento/backend-tax-grpc';

import { type SeedTaxCondition } from './SeedTaxCondition.js';

export interface SeedTaxRule {
  /** Any line when empty. */
  classNames: readonly string[];
  conditions: readonly SeedTaxCondition[];
  name: string;
  requirementNames: readonly string[];
  treatment: TaxTreatment;
}

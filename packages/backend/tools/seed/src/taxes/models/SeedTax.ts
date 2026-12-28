import { type TaxEffect, type TaxPlace } from '@pimiento/backend-tax-grpc';

import { type SeedTaxRelation } from './SeedTaxRelation.js';
import { type SeedTaxRule } from './SeedTaxRule.js';

export interface SeedTax {
  effect: TaxEffect;
  name: string;
  place: TaxPlace;
  relations: readonly SeedTaxRelation[];
  /** The first one that matches a line decides. */
  rules: readonly SeedTaxRule[];
  zoneName: string;
}

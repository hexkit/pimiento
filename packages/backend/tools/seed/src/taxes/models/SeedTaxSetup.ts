import {
  type CreateTaxRequirement,
  type CreateTaxZone,
} from '@pimiento/backend-tax-grpc';

import { type SeedTax } from './SeedTax.js';

export interface SeedTaxSetup {
  classNames: readonly string[];
  requirements: readonly CreateTaxRequirement[];
  /** A tax comes after the taxes it has a relation to. */
  taxes: readonly SeedTax[];
  zones: readonly CreateTaxZone[];
}

import { type TaxCondition } from '@pimiento/backend-tax-grpc';

import { type SeedTaxPlaceCondition } from './SeedTaxPlaceCondition.js';

export type SeedTaxCondition = SeedTaxPlaceCondition | TaxCondition;

import { type Tax, type TaxRule } from '@pimiento/backend-http';

import { type TaxChoices } from './TaxChoices.ts';

export interface TaxAdministration {
  choices: TaxChoices;
  tax: Tax;
  taxRules: readonly TaxRule[];
}

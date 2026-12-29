import { type TaxScope } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export const taxScopeChoices: readonly ExplainedChoice<TaxScope>[] = [
  {
    hint: 'Calculated for each item and shipping charge, such as VAT.',
    label: 'Each item',
    value: 'line',
  },
  {
    hint: 'One fixed fee for each order, such as a retail delivery fee. It cannot be a percentage.',
    label: 'The whole order',
    value: 'order',
  },
];

import { type TaxRequirementScope } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export const taxRequirementScopeChoices: readonly ExplainedChoice<TaxRequirementScope>[] =
  [
    {
      hint: 'Met or not for each item, such as a recognition for one vehicle.',
      label: 'For each item',
      value: 'line',
    },
    {
      hint: 'Met once for everything in the order, such as a valid VAT number.',
      label: 'For the whole order',
      value: 'order',
    },
  ];

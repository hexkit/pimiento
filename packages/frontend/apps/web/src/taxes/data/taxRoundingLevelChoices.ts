import { type TaxRoundingLevel } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export const taxRoundingLevelChoices: readonly ExplainedChoice<TaxRoundingLevel>[] =
  [
    {
      hint: 'The tax of each item is rounded to a cent, then added up.',
      label: 'Each item',
      value: 'line',
    },
    {
      hint: 'The tax is added up first and rounded once for each rate.',
      label: 'The whole order',
      value: 'order',
    },
  ];

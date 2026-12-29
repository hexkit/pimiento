import { type TaxPlaceLevel } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export const taxPlaceLevelChoices: readonly ExplainedChoice<TaxPlaceLevel>[] = [
  {
    hint: 'Compares only the countries.',
    label: 'Country',
    value: 'country',
  },
  {
    hint: 'Compares the provinces too.',
    label: 'Province',
    value: 'province',
  },
];

import { type TaxAttributeSubject } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export const taxAttributeSubjectChoices: readonly ExplainedChoice<TaxAttributeSubject>[] =
  [
    {
      hint: 'A fact about what is sold, such as its purchase cost.',
      label: 'The item',
      value: 'line',
    },
    {
      hint: 'A fact about who buys, such as a tax scheme.',
      label: 'The buyer',
      value: 'buyer',
    },
  ];

import { type TaxAttributeTest } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export const taxAttributeTestTypeChoices: readonly ExplainedChoice<
  TaxAttributeTest['type']
>[] = [
  {
    hint: 'Only whether the detail is known, whatever its value.',
    label: 'Is known or not',
    value: 'presence',
  },
  {
    hint: 'A detail answered with yes or no, such as whether an item is reused.',
    label: 'Is yes or no',
    value: 'flag',
  },
  {
    hint: 'A number, such as grams of sugar.',
    label: 'Is a number between',
    value: 'number',
  },
  {
    hint: 'A text that is one of a list, such as a tax scheme.',
    label: 'Is one of these texts',
    value: 'text',
  },
];

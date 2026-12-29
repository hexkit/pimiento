import { type TaxEffect } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export const taxEffectChoices: readonly ExplainedChoice<TaxEffect>[] = [
  {
    hint: 'Part of the total of the order, such as VAT or sales tax.',
    label: 'The buyer pays it to you',
    value: 'charge',
  },
  {
    hint: 'Taken off what the buyer pays you, such as an income tax withheld from an invoice.',
    label: 'The buyer keeps it and pays it to the tax office',
    value: 'withhold',
  },
  {
    hint: 'Changes no amount. It appears on the invoice for information.',
    label: 'It is only reported',
    value: 'report',
  },
];

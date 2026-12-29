import { type TaxScope } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';
import { type TaxTreatmentKind } from '../models/TaxTreatmentKind.ts';

const UNTAXED_CHOICE: ExplainedChoice<TaxTreatmentKind> = {
  hint: 'Nothing to pay, with the reason for the invoice.',
  label: 'No tax',
  value: 'untaxed',
};

export const taxTreatmentKindChoicesByScope: Readonly<
  Record<TaxScope, readonly ExplainedChoice<TaxTreatmentKind>[]>
> = {
  line: [
    {
      hint: 'Such as 21% of the price.',
      label: 'A percentage',
      value: 'percentage',
    },
    {
      hint: 'Such as 0% up to 110 USD and 4% from there.',
      label: 'A percentage that depends on the price',
      value: 'brackets',
    },
    {
      hint: 'Such as 0.05 EUR for each bag.',
      label: 'An amount for each unit',
      value: 'unit',
    },
    UNTAXED_CHOICE,
    {
      hint: 'For shipping charges: taxes the shipping like the items it delivers.',
      label: 'The same as the items delivered',
      value: 'follow-items',
    },
  ],
  order: [
    {
      hint: 'Such as 0.31 USD for each order.',
      label: 'A fixed fee',
      value: 'order-fee',
    },
    UNTAXED_CHOICE,
  ],
};

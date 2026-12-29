import { type TaxRelationKind } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export const taxRelationKindChoices: readonly ExplainedChoice<TaxRelationKind>[] =
  [
    {
      hint: 'This tax is calculated on the price plus the other tax, such as a VAT on top of an excise.',
      label: 'Is also calculated on',
      value: 'base-includes',
    },
    {
      hint: 'This tax is calculated on the other tax alone, such as a surcharge of 10% of the income tax.',
      label: 'Is calculated only on',
      value: 'base-is',
    },
    {
      hint: 'The other tax is subtracted from this one, such as a state tax already paid.',
      label: 'Is reduced by',
      value: 'credits',
    },
    {
      hint: 'When this tax applies, the other one does not.',
      label: 'Replaces',
      value: 'replaces',
    },
  ];

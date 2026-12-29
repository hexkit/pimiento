import { type TaxBracketMode } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export const taxBracketModeChoices: readonly ExplainedChoice<TaxBracketMode>[] =
  [
    {
      hint: 'The price decides the rate, and the rate applies to all of it.',
      label: 'One rate for the whole price',
      value: 'whole',
    },
    {
      hint: 'Each rate applies only to the part of the price in its bracket, like an income tax.',
      label: 'Each rate for its part of the price',
      value: 'slice',
    },
  ];

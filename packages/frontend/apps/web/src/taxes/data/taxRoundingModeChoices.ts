import { type TaxRoundingMode } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export const taxRoundingModeChoices: readonly ExplainedChoice<TaxRoundingMode>[] =
  [
    {
      hint: 'The usual choice: 0.125 becomes 0.13.',
      label: 'To the nearest, halves up',
      value: 'half-up',
    },
    {
      hint: '0.125 becomes 0.12, and 0.135 becomes 0.14.',
      label: 'To the nearest, halves to the even digit',
      value: 'half-even',
    },
    {
      hint: '0.129 becomes 0.12.',
      label: 'Always down',
      value: 'down',
    },
    {
      hint: '0.121 becomes 0.13.',
      label: 'Always up',
      value: 'up',
    },
  ];

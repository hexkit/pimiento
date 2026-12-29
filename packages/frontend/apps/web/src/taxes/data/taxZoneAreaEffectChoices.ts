import { type TaxZoneAreaEffect } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export const taxZoneAreaEffectChoices: readonly ExplainedChoice<TaxZoneAreaEffect>[] =
  [
    {
      hint: 'Addresses here are in the tax zone, unless an excluded area covers them.',
      label: 'Include',
      value: 'include',
    },
    {
      hint: 'Addresses here are out of the tax zone, even inside an included area.',
      label: 'Exclude',
      value: 'exclude',
    },
  ];

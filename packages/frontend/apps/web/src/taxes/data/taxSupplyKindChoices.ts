import { type TaxSupplyKind } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export const taxSupplyKindChoices: readonly ExplainedChoice<TaxSupplyKind>[] = [
  {
    hint: 'Goods that are shipped.',
    label: 'Delivered to an address',
    value: 'delivery',
  },
  {
    hint: 'Such as a pickup in the shop or a repair.',
    label: 'Handed over or done at a place',
    value: 'on-site',
  },
  {
    hint: 'Such as a download.',
    label: 'At a distance, with nothing to ship',
    value: 'remote',
  },
];

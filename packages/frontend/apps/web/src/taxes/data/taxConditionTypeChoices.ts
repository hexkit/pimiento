import { type TaxCondition } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export const taxConditionTypeChoices: readonly ExplainedChoice<
  TaxCondition['type']
>[] = [
  {
    hint: 'Such as only when a business buys.',
    label: 'Who buys',
    value: 'buyer-kind',
  },
  {
    hint: 'Such as only when the delivery leaves from another tax zone.',
    label: 'Where something is',
    value: 'place',
  },
  {
    hint: 'Such as only when the store and the delivery are in the same country.',
    label: 'Whether two places match',
    value: 'same-place',
  },
  {
    hint: 'Such as only for downloads.',
    label: 'How it reaches the buyer',
    value: 'supply-kind',
  },
  {
    hint: 'Such as only for orders under 150 EUR, without counting the shipping.',
    label: 'The amount of the order',
    value: 'order-amount',
  },
  {
    hint: 'Such as only for items with a known purchase cost. Your developers name these details.',
    label: 'Another detail of the item or the buyer',
    value: 'attribute',
  },
];

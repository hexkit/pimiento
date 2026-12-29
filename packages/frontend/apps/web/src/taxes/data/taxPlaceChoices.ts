import { type TaxPlace } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export const taxPlaceChoices: readonly ExplainedChoice<TaxPlace>[] = [
  {
    hint: 'The usual choice for goods: a parcel to Paris is taxed as in Paris.',
    label: 'Where it is delivered',
    value: 'destination',
  },
  {
    hint: 'The address the parcel leaves from, such as your warehouse.',
    label: 'Where it is sent from',
    value: 'origin',
  },
  {
    hint: 'The usual choice for downloads and other services at a distance.',
    label: 'Where the buyer is',
    value: 'buyer',
  },
  {
    hint: 'Your own address, whatever the buyer’s is.',
    label: 'Where the store is',
    value: 'seller',
  },
];

import { type TaxBuyerKind } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export const taxBuyerKindChoices: readonly ExplainedChoice<TaxBuyerKind>[] = [
  {
    hint: 'A person who buys for themselves.',
    label: 'A consumer',
    value: 'consumer',
  },
  {
    hint: 'A company or a professional who buys for their work.',
    label: 'A business',
    value: 'business',
  },
];

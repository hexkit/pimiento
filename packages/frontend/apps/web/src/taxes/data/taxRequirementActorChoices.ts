import { type TaxRequirementActor } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export const taxRequirementActorChoices: readonly ExplainedChoice<TaxRequirementActor>[] =
  [
    {
      hint: 'Such as sending a certificate.',
      label: 'The buyer',
      value: 'buyer',
    },
    {
      hint: 'Such as checking a VAT number.',
      label: 'The store',
      value: 'store',
    },
    {
      hint: 'Such as granting a recognition.',
      label: 'A public authority',
      value: 'authority',
    },
  ];

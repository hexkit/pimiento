import { type ExplainedChoice } from '../models/ExplainedChoice.ts';
import { type TaxZonePostalCodeKind } from '../models/TaxZonePostalCodeKind.ts';

export const taxZonePostalCodeKindChoices: readonly ExplainedChoice<TaxZonePostalCodeKind>[] =
  [
    {
      hint: 'The whole country, province, or city.',
      label: 'Every postal code',
      value: 'any',
    },
    {
      hint: 'Such as 35001 and 35002. Each one becomes an area.',
      label: 'Exact postal codes',
      value: 'exact',
    },
    {
      hint: 'Such as 35, for 35001 and every other code that starts with 35.',
      label: 'Postal codes that start with',
      value: 'prefix',
    },
    {
      hint: 'Such as 38000 to 38999, both included.',
      label: 'A range of postal codes',
      value: 'range',
    },
  ];

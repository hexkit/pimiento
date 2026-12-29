import { type UntaxedCategory } from '@pimiento/backend-http';

import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export const untaxedCategoryChoices: readonly ExplainedChoice<UntaxedCategory>[] =
  [
    {
      hint: 'Such as some food or books.',
      label: 'Taxed at 0%',
      value: 'zero-rated',
    },
    {
      hint: 'Such as education or health care.',
      label: 'Exempt',
      value: 'exempt',
    },
    {
      hint: 'A reverse charge, usually between businesses of different countries.',
      label: 'The buyer declares the tax',
      value: 'reverse-charge',
    },
    {
      hint: 'Needs the valid VAT number of the buyer.',
      label: 'Sale to a business in another EU country',
      value: 'intra-community',
    },
    {
      hint: 'Goods that leave the country, or the European Union.',
      label: 'Export',
      value: 'export',
    },
    {
      hint: 'The tax does not cover it at all.',
      label: 'Outside this tax',
      value: 'out-of-scope',
    },
  ];

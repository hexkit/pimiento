import { type TaxItemKind } from '../models/TaxItemKind.ts';

export const taxItemSegments: Readonly<Record<TaxItemKind, string>> = {
  tax: 'taxes',
  taxRequirement: 'taxes/requirements',
  taxZone: 'taxes/zones',
};

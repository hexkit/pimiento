import { type TaxItemKind } from '../models/TaxItemKind.ts';

interface TaxItemNoun {
  plural: string;
  singular: string;
}

export const taxItemNouns: Readonly<Record<TaxItemKind, TaxItemNoun>> = {
  tax: { plural: 'taxes', singular: 'tax' },
  taxRequirement: { plural: 'tax requirements', singular: 'tax requirement' },
  taxZone: { plural: 'tax zones', singular: 'tax zone' },
};

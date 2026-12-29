import { readFormText } from '../../users/calculations/readFormText.ts';
import { type TaxItemKind } from '../models/TaxItemKind.ts';

export function readTaxItemKind(formData: FormData): TaxItemKind {
  const text: string = readFormText(formData, 'kind');

  return text === 'taxRequirement' || text === 'taxZone' ? text : 'tax';
}

import { readFormText } from '../../users/calculations/readFormText.ts';
import { type ProductTermKind } from '../models/ProductTerm.ts';

export function readProductTermKind(formData: FormData): ProductTermKind {
  return readFormText(formData, 'kind') === 'type' ? 'type' : 'tag';
}

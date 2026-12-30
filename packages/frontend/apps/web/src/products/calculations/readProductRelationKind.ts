import { readFormText } from '../../users/calculations/readFormText.ts';
import { type ProductRelationKind } from '../models/ProductRelation.ts';

export function readProductRelationKind(
  formData: FormData,
): ProductRelationKind {
  return readFormText(formData, 'kind') === 'category' ? 'category' : 'tag';
}

import { readFormText } from '../../users/calculations/readFormText.ts';

export function readTaxName(formData: FormData): string {
  return readFormText(formData, 'name').trim();
}

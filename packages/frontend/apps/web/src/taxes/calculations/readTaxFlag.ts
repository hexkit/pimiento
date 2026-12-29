import { readFormText } from '../../users/calculations/readFormText.ts';

export function readTaxFlag(formData: FormData, name: string): boolean {
  return readFormText(formData, name) === 'true';
}

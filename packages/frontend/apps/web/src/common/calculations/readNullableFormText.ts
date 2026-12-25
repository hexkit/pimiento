import { readFormText } from '../../users/calculations/readFormText.ts';

export function readNullableFormText(
  formData: FormData,
  name: string,
): string | null {
  const text: string = readFormText(formData, name).trim();

  return text === '' ? null : text;
}

import { readNullableFormText } from '../../common/calculations/readNullableFormText.ts';

export function readNonNegativeNumber(
  formData: FormData,
  name: string,
): number | null | undefined {
  const text: string | null = readNullableFormText(formData, name);

  if (text === null) {
    return null;
  }

  const value: number = Number(text);

  return Number.isFinite(value) && value >= 0 ? value : undefined;
}

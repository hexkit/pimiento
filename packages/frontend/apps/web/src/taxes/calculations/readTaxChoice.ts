import { readFormText } from '../../users/calculations/readFormText.ts';
import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export function readTaxChoice<TValue extends string>(
  formData: FormData,
  name: string,
  choices: readonly ExplainedChoice<TValue>[],
): TValue | undefined {
  const text: string = readFormText(formData, name);

  return choices.find(
    ({ value }: ExplainedChoice<TValue>): boolean => value === text,
  )?.value;
}

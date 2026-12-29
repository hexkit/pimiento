import { type ExplainedChoice } from '../models/ExplainedChoice.ts';

export function findChoiceLabel<TValue extends string>(
  choices: readonly ExplainedChoice<TValue>[],
  value: TValue,
): string {
  return (
    choices.find(
      (choice: ExplainedChoice<TValue>): boolean => choice.value === value,
    )?.label ?? value
  );
}

import { serializeValue } from './serializeValue.js';

export function uniqueValues<TValue>(values: readonly TValue[]): TValue[] {
  return [
    ...new Map(
      values.map((value: TValue): [string, TValue] => [
        serializeValue(value),
        value,
      ]),
    ).values(),
  ];
}

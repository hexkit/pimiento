import { type NullableValue } from '../models/NullableValue.js';

export function buildGrpcNullableValue<TValue>(
  value: TValue | null | undefined,
): NullableValue<TValue> | undefined {
  if (value === undefined) {
    return undefined;
  }

  return value === null ? {} : { value };
}

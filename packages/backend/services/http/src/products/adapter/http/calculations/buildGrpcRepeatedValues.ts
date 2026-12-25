import { type RepeatedValues } from '../models/RepeatedValues.js';

export function buildGrpcRepeatedValues<TValue>(
  values: TValue[] | undefined,
): RepeatedValues<TValue> | undefined {
  return values === undefined ? undefined : { values };
}

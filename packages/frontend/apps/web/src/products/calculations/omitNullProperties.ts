import { type NonNullProperties } from '../models/NonNullProperties.ts';

export function omitNullProperties<TObject extends object>(
  object: TObject,
): NonNullProperties<TObject> {
  return Object.fromEntries(
    Object.entries(object).filter(
      ([, value]: [string, unknown]): boolean => value !== null,
    ),
  ) as NonNullProperties<TObject>;
}

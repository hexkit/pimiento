type Defined<TObject> = {
  [TKey in keyof TObject]?: Exclude<TObject[TKey], undefined>;
};

export function omitUndefined<TObject extends object>(
  object: TObject,
): Defined<TObject> {
  return Object.fromEntries(
    Object.entries(object).filter(
      ([, value]: [string, unknown]): boolean => value !== undefined,
    ),
  ) as Defined<TObject>;
}

export function buildCombinations<TValue>(
  valueLists: readonly (readonly TValue[])[],
): TValue[][] {
  return valueLists.reduce<TValue[][]>(
    (combinations: TValue[][], values: readonly TValue[]): TValue[][] =>
      combinations.flatMap((combination: TValue[]): TValue[][] =>
        values.map((value: TValue): TValue[] => [...combination, value]),
      ),
    [[]],
  );
}

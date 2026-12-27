interface Identified {
  id: string;
}

export function sortByIds<TItem extends Identified>(
  items: readonly TItem[],
  ids: readonly string[],
): TItem[] {
  return [...items].sort(
    (first: TItem, second: TItem): number =>
      ids.indexOf(first.id) - ids.indexOf(second.id),
  );
}

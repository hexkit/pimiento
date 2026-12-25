export function moveItem<TItem>(
  items: readonly TItem[],
  fromIndex: number,
  toIndex: number,
): TItem[] {
  const otherItems: TItem[] = items.filter(
    (_item: TItem, index: number): boolean => index !== fromIndex,
  );

  return [
    ...otherItems.slice(0, toIndex),
    ...items.slice(fromIndex, fromIndex + 1),
    ...otherItems.slice(toIndex),
  ];
}

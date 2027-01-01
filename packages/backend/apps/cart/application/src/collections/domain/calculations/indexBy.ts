export function indexBy<TItem>(
  items: readonly TItem[],
  readKey: (item: TItem) => string,
): Map<string, TItem> {
  return new Map<string, TItem>(
    items.map((item: TItem): [string, TItem] => [readKey(item), item]),
  );
}

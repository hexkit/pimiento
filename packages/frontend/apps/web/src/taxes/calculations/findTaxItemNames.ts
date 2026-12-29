import { type TaxItem } from '../models/TaxItem.ts';

export function findTaxItemNames(
  items: readonly TaxItem[],
  ids: readonly string[],
): string[] {
  return ids.map(
    (id: string): string =>
      items.find((item: TaxItem): boolean => item.id === id)?.name ?? id,
  );
}

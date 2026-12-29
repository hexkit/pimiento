import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { type TaxItem } from '../models/TaxItem.ts';

export function buildTaxItemChoices(
  items: readonly TaxItem[],
  chosenIds: readonly string[],
): SelectChoice[] {
  const chosenItems: TaxItem[] = chosenIds.flatMap((id: string): TaxItem[] =>
    items.filter((item: TaxItem): boolean => item.id === id),
  );
  const otherItems: TaxItem[] = items.filter(
    ({ id }: TaxItem): boolean => !chosenIds.includes(id),
  );

  return [...chosenItems, ...otherItems].map(
    ({ id, name }: TaxItem): SelectChoice => ({ label: name, value: id }),
  );
}

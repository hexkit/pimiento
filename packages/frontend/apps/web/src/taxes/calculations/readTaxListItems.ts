import { readFormTexts } from '../../common/calculations/readFormTexts.ts';
import { buildTaxListItemPath } from './buildTaxListItemPath.ts';
import { buildTaxListKeysName } from './buildTaxListKeysName.ts';

export function readTaxListItems<TItem extends object>(
  formData: FormData,
  listName: string,
  readItem: (formData: FormData, itemPath: string) => TItem | undefined,
): TItem[] | undefined {
  const keys: string[] = readFormTexts(
    formData,
    buildTaxListKeysName(listName),
  );
  const items: TItem[] = keys.flatMap((key: string): TItem[] => {
    const item: TItem | undefined = readItem(
      formData,
      buildTaxListItemPath(listName, key),
    );

    return item === undefined ? [] : [item];
  });

  return items.length === keys.length ? items : undefined;
}

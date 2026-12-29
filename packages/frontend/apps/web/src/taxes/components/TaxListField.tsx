'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { ListItemControls } from '../../common/components/ListItemControls.tsx';
import { buildTaxListItemPath } from '../calculations/buildTaxListItemPath.ts';
import { buildTaxListKeysName } from '../calculations/buildTaxListKeysName.ts';

interface TaxListFieldProps<TItem> {
  addLabel: string;
  hint: string;
  itemLabel: string;
  items: readonly TItem[];
  label: string;
  maximumCount: number;
  minimumCount?: number;
  name: string;
  newItem: TItem;
  renderItem: (item: TItem, itemPath: string) => React.ReactNode;
}

interface TaxListItemDraft<TItem> {
  item: TItem;
  key: number;
}

export function TaxListField<TItem>({
  addLabel,
  hint,
  itemLabel,
  items,
  label,
  maximumCount,
  minimumCount = 0,
  name,
  newItem,
  renderItem,
}: TaxListFieldProps<TItem>): React.JSX.Element {
  const [drafts, setDrafts] = useState<TaxListItemDraft<TItem>[]>(
    (): TaxListItemDraft<TItem>[] =>
      items.map((item: TItem, key: number): TaxListItemDraft<TItem> => ({
        item,
        key,
      })),
  );
  const [nextKey, setNextKey] = useState<number>(items.length);

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold text-stone-800">{label}</legend>
      <p className="text-xs text-stone-500">{hint}</p>
      {drafts.length === 0 ? null : (
        <ol className="space-y-3">
          {drafts.map(
            (
              { item, key }: TaxListItemDraft<TItem>,
              index: number,
            ): React.JSX.Element => {
              const itemName: string = `${itemLabel} ${String(index + 1)}`;

              return (
                <li
                  className="space-y-3 rounded-2xl bg-stone-50 p-4 ring-1 ring-stone-200"
                  key={key}
                >
                  <input
                    name={buildTaxListKeysName(name)}
                    type="hidden"
                    value={key}
                  />
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">{itemName}</p>
                    <ListItemControls
                      index={index}
                      isRemovable={drafts.length > minimumCount}
                      itemName={itemName}
                      items={drafts}
                      onChange={setDrafts}
                    />
                  </div>
                  {renderItem(item, buildTaxListItemPath(name, key))}
                </li>
              );
            },
          )}
        </ol>
      )}
      {drafts.length < maximumCount ? (
        <button
          className={buildButtonClassName('secondary')}
          onClick={() => {
            setDrafts([...drafts, { item: newItem, key: nextKey }]);
            setNextKey(nextKey + 1);
          }}
          type="button"
        >
          <Plus aria-hidden className="size-4" />
          {addLabel}
        </button>
      ) : null}
    </fieldset>
  );
}

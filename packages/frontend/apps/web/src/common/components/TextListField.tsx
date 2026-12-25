'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';

import { buildButtonClassName } from '../calculations/buildButtonClassName.ts';
import { buildFieldClassName } from '../calculations/buildFieldClassName.ts';
import { type ListFieldItem } from '../models/ListFieldItem.ts';
import { ListItemControls } from './ListItemControls.tsx';

interface TextListFieldProps {
  addLabel: string;
  hint: string;
  idName?: string;
  itemLabel: string;
  items: readonly ListFieldItem[];
  label: string;
  maximumCount: number;
  maxLength: number;
  minimumCount: number;
  name: string;
  type: 'text' | 'url';
}

interface TextDraft extends ListFieldItem {
  key: number;
}

const NEW_ITEM: ListFieldItem = { id: '', text: '' };

function buildInitialDrafts(
  items: readonly ListFieldItem[],
  minimumCount: number,
): TextDraft[] {
  const missingCount: number = Math.max(minimumCount - items.length, 0);

  return [
    ...items,
    ...Array.from({ length: missingCount }, (): ListFieldItem => NEW_ITEM),
  ].map((item: ListFieldItem, key: number): TextDraft => ({ ...item, key }));
}

export function TextListField({
  addLabel,
  hint,
  idName,
  itemLabel,
  items,
  label,
  maximumCount,
  maxLength,
  minimumCount,
  name,
  type,
}: TextListFieldProps): React.JSX.Element {
  const [drafts, setDrafts] = useState<TextDraft[]>((): TextDraft[] =>
    buildInitialDrafts(items, minimumCount),
  );
  const [nextKey, setNextKey] = useState<number>(drafts.length);

  function addDraft(): void {
    setDrafts([...drafts, { ...NEW_ITEM, key: nextKey }]);
    setNextKey(nextKey + 1);
  }

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold text-stone-800">{label}</legend>
      <p className="text-xs text-stone-500">{hint}</p>
      {drafts.length === 0 ? null : (
        <ol className="space-y-2">
          {drafts.map((draft: TextDraft, index: number): React.JSX.Element => {
            const itemName: string = `${itemLabel} ${String(index + 1)}`;

            return (
              <li className="flex items-center gap-2" key={draft.key}>
                {idName === undefined ? null : (
                  <input name={idName} type="hidden" value={draft.id} />
                )}
                <input
                  aria-label={itemName}
                  autoComplete="off"
                  className={buildFieldClassName()}
                  defaultValue={draft.text}
                  maxLength={maxLength}
                  name={name}
                  required
                  type={type}
                />
                <ListItemControls
                  index={index}
                  isRemovable={drafts.length > minimumCount}
                  itemName={itemName}
                  items={drafts}
                  onChange={setDrafts}
                />
              </li>
            );
          })}
        </ol>
      )}
      {drafts.length < maximumCount ? (
        <button
          className={buildButtonClassName('secondary')}
          onClick={addDraft}
          type="button"
        >
          <Plus aria-hidden className="size-4" />
          {addLabel}
        </button>
      ) : null}
    </fieldset>
  );
}

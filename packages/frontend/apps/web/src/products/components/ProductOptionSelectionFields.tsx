'use client';

import {
  type ProductOption,
  type ProductOptionSelection,
  type ProductOptionValue,
} from '@pimiento/backend-http';
import { Plus } from 'lucide-react';
import { useState } from 'react';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { buildFieldClassName } from '../../common/calculations/buildFieldClassName.ts';
import { CheckboxGroupField } from '../../common/components/CheckboxGroupField.tsx';
import { ListItemControls } from '../../common/components/ListItemControls.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { buildProductOptionFieldName } from '../calculations/buildProductOptionFieldName.ts';
import {
  MAXIMUM_OPTIONS_PER_PRODUCT,
  MAXIMUM_PRODUCT_OPTION_TEXT_LENGTH,
} from '../models/productAdministrationLimits.ts';
import {
  type ExistingProductOptionSelectionDraft,
  type ProductOptionSelectionDraft,
} from '../models/ProductOptionSelectionDraft.ts';
import { ProductBadge } from './ProductBadge.tsx';
import { ProductOptionValuesField } from './ProductOptionValuesField.tsx';

interface ProductOptionSelectionFieldsProps {
  productOptions: readonly ProductOption[];
  selections: readonly ProductOptionSelection[];
  sharedOptions: readonly ProductOption[];
}

const NEW_OPTION_NAME: string = 'New option';

function listValueIds(option: ProductOption): string[] {
  return option.values.map(({ id }: ProductOptionValue): string => id);
}

function ExistingOptionFields({
  draft,
}: {
  draft: ExistingProductOptionSelectionDraft;
}): React.JSX.Element {
  const { key, option, valueIds }: ExistingProductOptionSelectionDraft = draft;

  return (
    <>
      <input
        name={buildProductOptionFieldName(key, 'optionId')}
        type="hidden"
        value={option.id}
      />
      <CheckboxGroupField
        choices={option.values.map(
          ({ id, value }: ProductOptionValue): SelectChoice => ({
            label: value,
            value: id,
          }),
        )}
        defaultValues={valueIds}
        emptyText="This option has no values."
        label={`Values of ${option.title}`}
        name={buildProductOptionFieldName(key, 'valueIds')}
      />
    </>
  );
}

function ExclusiveOptionFields({
  optionKey,
}: {
  optionKey: number;
}): React.JSX.Element {
  return (
    <>
      <TextField
        autoComplete="off"
        hint="1 to 128 characters, such as Engraving."
        label="Option title"
        maxLength={MAXIMUM_PRODUCT_OPTION_TEXT_LENGTH}
        name={buildProductOptionFieldName(optionKey, 'title')}
        type="text"
      />
      <ProductOptionValuesField
        name={buildProductOptionFieldName(optionKey, 'values')}
        values={[]}
      />
    </>
  );
}

export function ProductOptionSelectionFields({
  productOptions,
  selections,
  sharedOptions,
}: ProductOptionSelectionFieldsProps): React.JSX.Element {
  const [drafts, setDrafts] = useState<ProductOptionSelectionDraft[]>(() =>
    productOptions.map(
      (option: ProductOption, key: number): ProductOptionSelectionDraft => ({
        key,
        option,
        valueIds:
          selections.find(
            ({ optionId }: ProductOptionSelection): boolean =>
              optionId === option.id,
          )?.valueIds ?? [],
      }),
    ),
  );
  const [nextKey, setNextKey] = useState<number>(drafts.length);
  const [chosenOptionId, setChosenOptionId] = useState<string>('');
  const unusedOptions: ProductOption[] = sharedOptions.filter(
    (sharedOption: ProductOption): boolean =>
      drafts.every(
        ({ option }: ProductOptionSelectionDraft): boolean =>
          option?.id !== sharedOption.id,
      ),
  );
  const optionToAdd: ProductOption | undefined =
    unusedOptions.find(
      ({ id }: ProductOption): boolean => id === chosenOptionId,
    ) ?? unusedOptions[0];
  const canAddOption: boolean = drafts.length < MAXIMUM_OPTIONS_PER_PRODUCT;

  function addDraft(draft: ProductOptionSelectionDraft): void {
    setDrafts([...drafts, draft]);
    setNextKey(nextKey + 1);
  }

  return (
    <div className="space-y-4">
      {drafts.length === 0 ? (
        <p className="text-sm text-stone-600">This product has no options.</p>
      ) : (
        <ol className="space-y-3">
          {drafts.map(
            (
              draft: ProductOptionSelectionDraft,
              index: number,
            ): React.JSX.Element => {
              const optionName: string = draft.option?.title ?? NEW_OPTION_NAME;
              const isExclusive: boolean = draft.option?.isExclusive ?? true;

              return (
                <li
                  className="space-y-3 rounded-2xl bg-stone-50 p-4"
                  key={draft.key}
                >
                  <input name="optionKeys" type="hidden" value={draft.key} />
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <p className="font-medium wrap-anywhere">{optionName}</p>
                      {isExclusive ? (
                        <ProductBadge tone="neutral">
                          Only this product
                        </ProductBadge>
                      ) : null}
                    </div>
                    <ListItemControls
                      index={index}
                      isRemovable
                      itemName={optionName}
                      items={drafts}
                      onChange={setDrafts}
                    />
                  </div>
                  {draft.option === undefined ? (
                    <ExclusiveOptionFields optionKey={draft.key} />
                  ) : (
                    <ExistingOptionFields draft={draft} />
                  )}
                </li>
              );
            },
          )}
        </ol>
      )}
      {canAddOption && optionToAdd !== undefined ? (
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-0 flex-1">
            <select
              aria-label="Shared option"
              className={buildFieldClassName()}
              onChange={(event: React.ChangeEvent<HTMLSelectElement>) => {
                setChosenOptionId(event.target.value);
              }}
              value={optionToAdd.id}
            >
              {unusedOptions.map(
                ({ id, title }: ProductOption): React.JSX.Element => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ),
              )}
            </select>
          </div>
          <button
            className={buildButtonClassName('secondary')}
            onClick={() => {
              addDraft({
                key: nextKey,
                option: optionToAdd,
                valueIds: listValueIds(optionToAdd),
              });
            }}
            type="button"
          >
            <Plus aria-hidden className="size-4" />
            Add shared option
          </button>
        </div>
      ) : null}
      {canAddOption ? (
        <button
          className={buildButtonClassName('secondary')}
          onClick={() => {
            addDraft({ key: nextKey, option: undefined });
          }}
          type="button"
        >
          <Plus aria-hidden className="size-4" />
          Add an option only for this product
        </button>
      ) : null}
    </div>
  );
}

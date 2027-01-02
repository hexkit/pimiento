'use client';

import {
  type ProductSearchResult,
  type ProductVariantPrice,
} from '@pimiento/backend-http';
import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useId, useMemo, useState } from 'react';

import {
  type LiveSearch,
  useLiveSearch,
} from '../../common/components/useLiveSearch.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { formatMoney } from '../../prices/calculations/formatMoney.ts';
import { suggestProducts } from '../api/suggestProducts.ts';
import { buildSearchHref } from '../calculations/buildSearchHref.ts';
import { findShownPrice } from '../calculations/findShownPrice.ts';
import { defaultSearchCriteria } from '../data/defaultSearchCriteria.ts';
import { SEARCH_PATH } from '../data/searchPath.ts';
import { MAXIMUM_SEARCH_TEXT_LENGTH } from '../models/searchLimits.ts';
import { ProductThumbnail } from './ProductThumbnail.tsx';

interface SearchComboboxProps {
  httpApiUrl: string;
  initialText: string;
}

const NO_OPTION_INDEX: number = -1;

export function SearchCombobox({
  httpApiUrl,
  initialText,
}: SearchComboboxProps): React.JSX.Element {
  const listId: string = useId();
  const router: ReturnType<typeof useRouter> = useRouter();
  const [text, setText] = useState<string>(initialText);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(NO_OPTION_INDEX);
  const search: (
    text: string,
  ) => Promise<HttpApiResult<ProductSearchResult[]>> = useMemo(
    () => suggestProducts.bind(null, httpApiUrl),
    [httpApiUrl],
  );
  const { isSearching, outcome, setValue }: LiveSearch<ProductSearchResult> =
    useLiveSearch(search);

  const suggestions: readonly ProductSearchResult[] =
    outcome?.result.isSuccess === true ? outcome.result.value : [];
  const isListShown: boolean = isOpen && suggestions.length > 0;

  function changeText(event: React.ChangeEvent<HTMLInputElement>): void {
    setText(event.target.value);
    setValue(event.target.value);
    setActiveIndex(NO_OPTION_INDEX);
    setIsOpen(true);
  }

  function close(): void {
    setActiveIndex(NO_OPTION_INDEX);
    setIsOpen(false);
  }

  function showResults(searchedText: string): void {
    close();
    router.push(buildSearchHref({ text: searchedText.trim() }));
  }

  function moveThroughOptions(
    event: React.KeyboardEvent<HTMLInputElement>,
  ): void {
    if (event.key === 'Escape') {
      close();

      return;
    }

    if (
      suggestions.length === 0 ||
      (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')
    ) {
      return;
    }

    event.preventDefault();

    if (isSearching) {
      return;
    }

    setIsOpen(true);
    setActiveIndex(
      event.key === 'ArrowDown'
        ? Math.min(activeIndex + 1, suggestions.length - 1)
        : Math.max(activeIndex - 1, NO_OPTION_INDEX),
    );
  }

  return (
    <form
      action={SEARCH_PATH}
      className="relative w-full"
      onSubmit={(event: React.SyntheticEvent<HTMLFormElement>): void => {
        event.preventDefault();
        showResults(suggestions[activeIndex]?.title ?? text);
      }}
      role="search"
    >
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-stone-400"
      />
      <input
        aria-activedescendant={
          isListShown && activeIndex !== NO_OPTION_INDEX
            ? buildOptionId(listId, activeIndex)
            : undefined
        }
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded={isListShown}
        aria-label="Search products"
        autoComplete="off"
        className="block w-full rounded-full border border-stone-300 bg-white py-2.5 pr-4 pl-11 text-sm text-ink shadow-xs transition placeholder:text-stone-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-200 focus:outline-none"
        enterKeyHint="search"
        maxLength={MAXIMUM_SEARCH_TEXT_LENGTH}
        name="q"
        onBlur={close}
        onChange={changeText}
        onFocus={(): void => {
          setIsOpen(true);
        }}
        onKeyDown={moveThroughOptions}
        placeholder="Search products from every store"
        role="combobox"
        type="text"
        value={text}
      />
      <ul
        aria-label="Suggested products"
        className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl bg-white p-2 shadow-xl ring-1 shadow-stone-900/10 ring-stone-200"
        hidden={!isListShown}
        id={listId}
        role="listbox"
      >
        {suggestions.map(
          (product: ProductSearchResult, index: number): React.JSX.Element => (
            <SuggestionOption
              id={buildOptionId(listId, index)}
              isActive={index === activeIndex}
              key={product.id}
              onSelect={(): void => {
                showResults(product.title);
              }}
              product={product}
            />
          ),
        )}
      </ul>
    </form>
  );
}

interface SuggestionOptionProps {
  id: string;
  isActive: boolean;
  onSelect: () => void;
  product: ProductSearchResult;
}

function SuggestionOption({
  id,
  isActive,
  onSelect,
  product,
}: SuggestionOptionProps): React.JSX.Element {
  const price: ProductVariantPrice | undefined = findShownPrice(
    product.prices,
    defaultSearchCriteria.currencyCode,
  );

  return (
    <li
      aria-selected={isActive}
      className={`flex cursor-pointer items-center gap-3 rounded-xl p-2 ${isActive ? 'bg-purple-100' : 'hover:bg-purple-50'}`}
      id={id}
      onMouseDown={(event: React.MouseEvent<HTMLLIElement>): void => {
        event.preventDefault();
        onSelect();
      }}
      role="option"
    >
      <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-purple-100">
        <ProductThumbnail
          iconClassName="size-6"
          sizes="2.75rem"
          url={product.thumbnail}
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">
          {product.title}
        </span>
        <span className="block truncate text-xs text-stone-500">
          {product.store.name}
        </span>
      </span>
      {price === undefined ? null : (
        <span className="font-display text-sm font-bold text-pepper-700">
          {formatMoney(price)}
        </span>
      )}
    </li>
  );
}

function buildOptionId(listId: string, index: number): string {
  return `${listId}-option-${index.toString()}`;
}

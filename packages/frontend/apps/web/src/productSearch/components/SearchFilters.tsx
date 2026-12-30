'use client';

import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { SelectField } from '../../common/components/SelectField.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { buildSearchHref } from '../calculations/buildSearchHref.ts';
import { readSearchCriteria } from '../calculations/readSearchCriteria.ts';
import { SEARCH_PATH } from '../data/searchPath.ts';
import { type SearchCriteria } from '../models/SearchCriteria.ts';

interface SearchFiltersProps {
  criteria: SearchCriteria;
  currencyChoices: readonly SelectChoice[];
}

const PRICE_PATTERN: string = '\\d+(\\.\\d{1,8})?';
const PRICE_TITLE: string = 'An amount such as 10 or 10.50';

export function SearchFilters({
  criteria,
  currencyChoices,
}: SearchFiltersProps): React.JSX.Element {
  const fieldsId: string = useId();
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const router: ReturnType<typeof useRouter> = useRouter();
  const sortChoices: SelectChoice[] = [
    {
      label: criteria.text === '' ? 'Newest' : 'Most relevant',
      value: 'relevance',
    },
    { label: 'Price: low to high', value: 'price-asc' },
    { label: 'Price: high to low', value: 'price-desc' },
  ];

  function showResults(event: React.SyntheticEvent<HTMLFormElement>): void {
    event.preventDefault();

    router.push(
      buildSearchHref(
        readSearchCriteria(
          Object.fromEntries(new FormData(event.currentTarget)) as Record<
            string,
            string
          >,
        ),
      ),
    );
  }

  function submitSelection(event: React.SyntheticEvent<HTMLFormElement>): void {
    if (event.target instanceof HTMLSelectElement) {
      event.currentTarget.requestSubmit();
    }
  }

  return (
    <form
      action={SEARCH_PATH}
      aria-label="Filters"
      className="rounded-3xl bg-white p-6 ring-1 ring-stone-200"
      onChange={submitSelection}
      onSubmit={showResults}
    >
      <h2 className="font-display text-lg font-bold">
        <button
          aria-controls={fieldsId}
          aria-expanded={isExpanded}
          className="flex w-full items-center gap-2 lg:hidden"
          onClick={(): void => {
            setIsExpanded(!isExpanded);
          }}
          type="button"
        >
          <SlidersHorizontal aria-hidden className="size-4 text-pepper-600" />
          Refine
          <ChevronDown
            aria-hidden
            className={`ml-auto size-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          />
        </button>
        <span className="hidden items-center gap-2 lg:flex">
          <SlidersHorizontal aria-hidden className="size-4 text-pepper-600" />
          Refine
        </span>
      </h2>
      <input name="q" type="hidden" value={criteria.text} />
      <input name="store" type="hidden" value={criteria.storeId ?? ''} />
      <div
        className={`mt-5 space-y-5 lg:block ${isExpanded ? 'block' : 'hidden'}`}
        id={fieldsId}
      >
        <SelectField
          choices={sortChoices}
          defaultValue={criteria.sort}
          label="Sort by"
          name="sort"
        />
        <SelectField
          choices={currencyChoices}
          defaultValue={criteria.currencyCode}
          label="Currency"
          name="currency"
        />
        <div className="grid grid-cols-2 gap-3">
          <TextField
            autoComplete="off"
            defaultValue={criteria.minimumPrice}
            inputMode="decimal"
            isRequired={false}
            label="Min price"
            name="min"
            pattern={PRICE_PATTERN}
            title={PRICE_TITLE}
            type="text"
          />
          <TextField
            autoComplete="off"
            defaultValue={criteria.maximumPrice}
            inputMode="decimal"
            isRequired={false}
            label="Max price"
            name="max"
            pattern={PRICE_PATTERN}
            title={PRICE_TITLE}
            type="text"
          />
        </div>
        <button
          className={`w-full ${buildButtonClassName('primary')}`}
          type="submit"
        >
          Show products
        </button>
      </div>
    </form>
  );
}

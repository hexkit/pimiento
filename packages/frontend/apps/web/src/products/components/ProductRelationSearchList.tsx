'use client';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { Alert } from '../../common/components/Alert.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import {
  type PagedLiveSearch,
  usePagedLiveSearch,
} from '../../common/components/usePagedLiveSearch.ts';
import { type ItemPage } from '../../common/models/ItemPage.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { describeNoMatches } from '../calculations/describeNoMatches.ts';
import { describeProductAdministrationFailure } from '../calculations/describeProductAdministrationFailure.ts';
import { productRelationNouns } from '../data/productRelationNouns.ts';
import { MAXIMUM_PRODUCT_TERM_VALUE_LENGTH } from '../models/productAdministrationLimits.ts';
import {
  type ProductRelation,
  type ProductRelationKind,
} from '../models/ProductRelation.ts';

interface ProductRelationSearchListProps<TRelation extends ProductRelation> {
  kind: ProductRelationKind;
  renderAction: (relation: TRelation) => React.ReactNode;
  search: (
    text: string | undefined,
    page: number,
  ) => Promise<HttpApiResult<ItemPage<TRelation>>>;
}

const FIRST_PAGE: number = 1;

function describeEmptyPage(
  plural: string,
  page: number,
  text: string | undefined,
): string {
  if (page > FIRST_PAGE) {
    return `There are no more ${plural}.`;
  }

  return text === undefined
    ? `This store has no ${plural} yet.`
    : describeNoMatches(plural, text);
}

/** Lists the categories or tags of a store a page at a time, and searches them by name. */
export function ProductRelationSearchList<TRelation extends ProductRelation>({
  kind,
  renderAction,
  search,
}: ProductRelationSearchListProps<TRelation>): React.JSX.Element {
  const { plural, singular }: { plural: string; singular: string } =
    productRelationNouns[kind];
  const {
    isSearching,
    outcome,
    setPage,
    setValue,
  }: PagedLiveSearch<TRelation> = usePagedLiveSearch(search);

  return (
    <div className="space-y-3">
      <TextField
        autoComplete="off"
        hint="With 1 or 2 characters, only an exact name matches."
        isRequired={false}
        label={`Name of the ${singular}`}
        maxLength={MAXIMUM_PRODUCT_TERM_VALUE_LENGTH}
        name="search"
        onChange={(event: React.ChangeEvent<HTMLInputElement>): void => {
          setValue(event.target.value);
        }}
        type="search"
      />
      <div aria-busy={isSearching} aria-live="polite" className="space-y-3">
        {outcome === undefined ? (
          <p className="text-sm text-stone-500">Searching…</p>
        ) : outcome.result.isSuccess ? (
          <>
            {outcome.result.value.items.length === 0 ? (
              <p className="text-sm text-stone-600">
                {describeEmptyPage(
                  plural,
                  outcome.result.value.page,
                  outcome.text,
                )}
              </p>
            ) : (
              <ul
                aria-label={`Matching ${plural}`}
                className="divide-y divide-stone-200"
              >
                {outcome.result.value.items.map(
                  (relation: TRelation): React.JSX.Element => (
                    <li
                      className="flex flex-wrap items-center justify-between gap-3 py-2"
                      key={relation.id}
                    >
                      <span className="min-w-0 flex-1 wrap-anywhere">
                        {relation.label}
                      </span>
                      {renderAction(relation)}
                    </li>
                  ),
                )}
              </ul>
            )}
            <ProductRelationSearchPages
              isDisabled={isSearching}
              onPageChange={setPage}
              relationPage={outcome.result.value}
            />
          </>
        ) : (
          <Alert tone="error">
            <p>{describeProductAdministrationFailure(outcome.result.code)}</p>
          </Alert>
        )}
      </div>
    </div>
  );
}

interface ProductRelationSearchPagesProps {
  isDisabled: boolean;
  onPageChange: (page: number) => void;
  relationPage: ItemPage<ProductRelation>;
}

function ProductRelationSearchPages({
  isDisabled,
  onPageChange,
  relationPage: { items, page, pageSize },
}: ProductRelationSearchPagesProps): React.JSX.Element | null {
  const hasNextPage: boolean = items.length === pageSize;
  const hasPreviousPage: boolean = page > FIRST_PAGE;

  if (!hasNextPage && !hasPreviousPage) {
    return null;
  }

  return (
    <div className="flex items-center justify-between gap-3">
      <button
        className={buildButtonClassName('secondary')}
        disabled={isDisabled || !hasPreviousPage}
        onClick={() => {
          onPageChange(page - 1);
        }}
        type="button"
      >
        Previous
      </button>
      <span className="text-sm text-stone-500">Page {page}</span>
      <button
        className={buildButtonClassName('secondary')}
        disabled={isDisabled || !hasNextPage}
        onClick={() => {
          onPageChange(page + 1);
        }}
        type="button"
      >
        Next
      </button>
    </div>
  );
}

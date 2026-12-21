'use client';

import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { Alert } from './Alert.tsx';
import { TextField } from './TextField.tsx';
import { type LiveSearch, useLiveSearch } from './useLiveSearch.ts';

interface LiveSearchFieldProps<TItem> {
  describeFailure: (code: HttpApiFailureCode) => string;
  describeNoMatch: (text: string) => string;
  hint: string;
  label: string;
  listLabel: string;
  maxLength: number;
  readItemKey: (item: TItem) => string;
  renderItem: (item: TItem) => React.ReactNode;
  search: (text: string) => Promise<HttpApiResult<readonly TItem[]>>;
}

export function LiveSearchField<TItem>({
  describeFailure,
  describeNoMatch,
  hint,
  label,
  listLabel,
  maxLength,
  readItemKey,
  renderItem,
  search,
}: LiveSearchFieldProps<TItem>): React.JSX.Element {
  const { isSearching, outcome, setValue }: LiveSearch<TItem> =
    useLiveSearch(search);

  return (
    <div className="space-y-3">
      <TextField
        autoComplete="off"
        hint={hint}
        label={label}
        maxLength={maxLength}
        name="search"
        onChange={(event: React.ChangeEvent<HTMLInputElement>): void => {
          setValue(event.target.value);
        }}
        type="search"
      />
      <div aria-live="polite" className="space-y-2">
        {isSearching ? (
          <p className="text-xs text-stone-500">Searching…</p>
        ) : null}
        {outcome === undefined ? null : outcome.result.isSuccess ? (
          outcome.result.value.length === 0 ? (
            <p className="text-sm text-stone-600" role="status">
              {describeNoMatch(outcome.text)}
            </p>
          ) : (
            <ul aria-label={listLabel} className="divide-y divide-stone-200">
              {outcome.result.value.map((item: TItem): React.JSX.Element => (
                <li key={readItemKey(item)}>{renderItem(item)}</li>
              ))}
            </ul>
          )
        ) : (
          <Alert tone="error">
            <p>{describeFailure(outcome.result.code)}</p>
          </Alert>
        )}
      </div>
    </div>
  );
}

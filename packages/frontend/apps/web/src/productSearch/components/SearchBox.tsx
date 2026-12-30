'use client';

import { useSearchParams } from 'next/navigation';

import { readSearchCriteria } from '../calculations/readSearchCriteria.ts';
import { SearchCombobox } from './SearchCombobox.tsx';

interface SearchBoxProps {
  httpApiUrl: string;
}

export function SearchBox({ httpApiUrl }: SearchBoxProps): React.JSX.Element {
  const { text }: ReturnType<typeof readSearchCriteria> = readSearchCriteria({
    q: useSearchParams().get('q') ?? undefined,
  });

  return (
    <SearchCombobox httpApiUrl={httpApiUrl} initialText={text} key={text} />
  );
}

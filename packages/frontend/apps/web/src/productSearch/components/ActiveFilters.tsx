import { X } from 'lucide-react';
import Link from 'next/link';

import { buildSearchHref } from '../calculations/buildSearchHref.ts';
import { describePriceRange } from '../calculations/describePriceRange.ts';
import { type SearchCriteria } from '../models/SearchCriteria.ts';

interface ActiveFiltersProps {
  criteria: SearchCriteria;
  storeName: string | undefined;
}

interface ActiveFilter {
  hrefWithoutIt: string;
  label: string;
}

export function ActiveFilters({
  criteria,
  storeName = 'One store',
}: ActiveFiltersProps): React.JSX.Element | null {
  const priceRange: string | undefined = describePriceRange(criteria);
  const filters: ActiveFilter[] = [
    ...(criteria.storeId === undefined
      ? []
      : [
          {
            hrefWithoutIt: buildSearchHref({ ...criteria, storeId: undefined }),
            label: storeName,
          },
        ]),
    ...(priceRange === undefined
      ? []
      : [
          {
            hrefWithoutIt: buildSearchHref({
              ...criteria,
              maximumPrice: '',
              minimumPrice: '',
            }),
            label: priceRange,
          },
        ]),
  ];

  if (filters.length === 0) {
    return null;
  }

  return (
    <ul aria-label="Active filters" className="flex flex-wrap gap-2">
      {filters.map(({ hrefWithoutIt, label }: ActiveFilter) => (
        <li key={label}>
          <Link
            aria-label={`Remove filter: ${label}`}
            className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-purple-100 py-1.5 pr-2.5 pl-3.5 text-sm font-semibold text-purple-900 hover:bg-purple-200"
            href={hrefWithoutIt}
          >
            <span className="truncate">{label}</span>
            <X aria-hidden className="size-4 shrink-0" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

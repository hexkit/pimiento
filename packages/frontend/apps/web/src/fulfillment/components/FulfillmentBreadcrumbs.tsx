import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { type Breadcrumb } from '../models/Breadcrumb.ts';

interface FulfillmentBreadcrumbsProps {
  breadcrumbs: readonly Breadcrumb[];
}

export function FulfillmentBreadcrumbs({
  breadcrumbs,
}: FulfillmentBreadcrumbsProps): React.JSX.Element {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm">
        {breadcrumbs.map(
          (breadcrumb: Breadcrumb, index: number): React.JSX.Element => (
            <li
              className="flex min-w-0 items-center gap-1.5"
              key={breadcrumb.label}
            >
              {index === 0 ? null : (
                <ChevronRight
                  aria-hidden
                  className="size-4 shrink-0 text-stone-400"
                />
              )}
              {breadcrumb.href === undefined ? (
                <span
                  aria-current="page"
                  className="font-semibold break-all text-ink"
                >
                  {breadcrumb.label}
                </span>
              ) : (
                <Link
                  className="font-semibold break-all text-purple-700 hover:text-purple-900"
                  href={breadcrumb.href}
                >
                  {breadcrumb.label}
                </Link>
              )}
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}

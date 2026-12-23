import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { buildButtonClassName } from '../calculations/buildButtonClassName.ts';

interface PageNavigationProps {
  hasNextPage: boolean;
  label: string;
  page: number;
  path: string;
}

const FIRST_PAGE: number = 1;

function buildPageHref(path: string, page: number): string {
  return `${path}?page=${String(page)}`;
}

export function PageNavigation({
  hasNextPage,
  label,
  page,
  path,
}: PageNavigationProps): React.JSX.Element | null {
  const hasPreviousPage: boolean = page > FIRST_PAGE;

  if (!hasPreviousPage && !hasNextPage) {
    return null;
  }

  return (
    <nav
      aria-label={label}
      className="flex items-center justify-between gap-3 border-t border-stone-200 pt-4"
    >
      {hasPreviousPage ? (
        <Link
          className={buildButtonClassName('secondary')}
          href={buildPageHref(path, page - 1)}
        >
          <ChevronLeft aria-hidden className="size-4" />
          Previous
        </Link>
      ) : (
        <span />
      )}
      <span className="text-sm text-stone-500">Page {page}</span>
      {hasNextPage ? (
        <Link
          className={buildButtonClassName('secondary')}
          href={buildPageHref(path, page + 1)}
        >
          Next
          <ChevronRight aria-hidden className="size-4" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

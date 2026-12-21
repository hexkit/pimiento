import { type Store, type StorePage } from '@pimiento/backend-http';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Store as StoreIcon,
} from 'lucide-react';
import Link from 'next/link';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { StoreCreationForm } from './StoreCreationForm.tsx';
import { StoreNameSearch } from './StoreNameSearch.tsx';

interface StoreDirectoryProps {
  storePage: StorePage;
}

const FIRST_PAGE: number = 1;

export function StoreDirectory({
  storePage,
}: StoreDirectoryProps): React.JSX.Element {
  const hasPreviousPage: boolean = storePage.page > FIRST_PAGE;
  const hasNextPage: boolean = storePage.items.length === storePage.pageSize;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-6 py-12">
      <div className="space-y-4">
        <Link
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-700 hover:text-purple-900"
          href="/admin"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Administration
        </Link>
        <div className="space-y-1 rounded-3xl bg-purple-100 p-8">
          <p className="text-sm font-semibold tracking-wide text-purple-700 uppercase">
            Admin
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">
            Stores
          </h1>
          <p className="text-stone-700">
            Create stores, remove them, and choose who manages each one.
          </p>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <section
          aria-labelledby="store-list-heading"
          className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200 lg:col-span-2"
        >
          <h2
            className="font-display text-xl font-bold"
            id="store-list-heading"
          >
            All stores
          </h2>
          {storePage.items.length === 0 ? (
            <p className="text-sm text-stone-600">
              {hasPreviousPage
                ? 'There are no more stores.'
                : 'There are no stores yet. Create the first one.'}
            </p>
          ) : (
            <ul className="divide-y divide-stone-200">
              {storePage.items.map((store: Store): React.JSX.Element => (
                <li key={store.id}>
                  <Link
                    className="flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-stone-50"
                    href={`/admin/stores/${encodeURIComponent(store.id)}`}
                  >
                    <StoreIcon
                      aria-hidden
                      className="size-5 shrink-0 text-pepper-600"
                    />
                    <span className="font-medium break-all">{store.name}</span>
                    <ChevronRight
                      aria-hidden
                      className="ml-auto size-4 shrink-0 text-stone-400"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {hasPreviousPage || hasNextPage ? (
            <nav
              aria-label="Store pages"
              className="flex items-center justify-between gap-3 border-t border-stone-200 pt-4"
            >
              {hasPreviousPage ? (
                <Link
                  className={buildButtonClassName('secondary')}
                  href={`/admin/stores?page=${String(storePage.page - 1)}`}
                >
                  <ChevronLeft aria-hidden className="size-4" />
                  Previous
                </Link>
              ) : (
                <span />
              )}
              <span className="text-sm text-stone-500">
                Page {storePage.page}
              </span>
              {hasNextPage ? (
                <Link
                  className={buildButtonClassName('secondary')}
                  href={`/admin/stores?page=${String(storePage.page + 1)}`}
                >
                  Next
                  <ChevronRight aria-hidden className="size-4" />
                </Link>
              ) : (
                <span />
              )}
            </nav>
          ) : null}
        </section>
        <div className="space-y-6 self-start">
          <section
            aria-labelledby="store-search-heading"
            className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200"
          >
            <h2
              className="font-display text-xl font-bold"
              id="store-search-heading"
            >
              Find a store
            </h2>
            <StoreNameSearch />
          </section>
          <section
            aria-labelledby="store-creation-heading"
            className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200"
          >
            <h2
              className="font-display text-xl font-bold"
              id="store-creation-heading"
            >
              New store
            </h2>
            <StoreCreationForm />
          </section>
        </div>
      </div>
    </div>
  );
}

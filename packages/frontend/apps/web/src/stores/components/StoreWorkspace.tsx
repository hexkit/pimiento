import { type Store } from '@pimiento/backend-http';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

import { StoreSectionNav } from './StoreSectionNav.tsx';

interface StoreWorkspaceProps {
  children: React.ReactNode;
  store: Store;
}

export function StoreWorkspace({
  children,
  store,
}: StoreWorkspaceProps): React.JSX.Element {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-6 py-12">
      <div className="space-y-4">
        <Link
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-700 hover:text-purple-900"
          href="/admin/stores"
        >
          <ArrowLeft aria-hidden className="size-4" />
          All stores
        </Link>
        <div className="space-y-1 rounded-3xl bg-purple-100 p-8">
          <p className="text-sm font-semibold tracking-wide text-purple-700 uppercase">
            Store
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight break-all">
            {store.name}
          </h1>
          <p className="text-sm break-all text-stone-600">{store.id}</p>
        </div>
        <StoreSectionNav storeId={store.id} />
      </div>
      {children}
    </div>
  );
}

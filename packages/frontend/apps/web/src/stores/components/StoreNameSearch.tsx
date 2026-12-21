'use client';

import { type Store } from '@pimiento/backend-http';
import { ChevronRight, Store as StoreIcon } from 'lucide-react';
import Link from 'next/link';

import { LiveSearchField } from '../../common/components/LiveSearchField.tsx';
import { searchStoresByName } from '../actions/searchStoresByName.ts';
import { describeStoreAdministrationFailure } from '../calculations/describeStoreAdministrationFailure.ts';
import { MAXIMUM_STORE_NAME_LENGTH } from '../models/storeAdministrationLimits.ts';

export function StoreNameSearch(): React.JSX.Element {
  return (
    <LiveSearchField
      describeFailure={describeStoreAdministrationFailure}
      describeNoMatch={(text: string): string =>
        `No store has a name containing “${text}”.`
      }
      hint="Type at least 3 characters of the store name to see the first 5 matches."
      label="Store name"
      listLabel="Matching stores"
      maxLength={MAXIMUM_STORE_NAME_LENGTH}
      readItemKey={(store: Store): string => store.id}
      renderItem={(store: Store): React.JSX.Element => (
        <Link
          className="flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-stone-50"
          href={`/admin/stores/${encodeURIComponent(store.id)}`}
        >
          <StoreIcon aria-hidden className="size-5 shrink-0 text-pepper-600" />
          <span className="font-medium break-all">{store.name}</span>
          <ChevronRight
            aria-hidden
            className="ml-auto size-4 shrink-0 text-stone-400"
          />
        </Link>
      )}
      search={searchStoresByName}
    />
  );
}

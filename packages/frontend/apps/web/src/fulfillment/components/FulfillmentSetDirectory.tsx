import {
  type FulfillmentSet,
  type FulfillmentSetPage,
  type StockLocation,
} from '@pimiento/backend-http';
import { ChevronRight, Truck } from 'lucide-react';
import Link from 'next/link';

import { PageNavigation } from '../../common/components/PageNavigation.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { deleteFulfillmentSet } from '../actions/deleteFulfillmentSet.ts';
import { buildFulfillmentSetHref } from '../calculations/buildFulfillmentSetHref.ts';
import { FulfillmentDeletionButton } from './FulfillmentDeletionButton.tsx';
import { FulfillmentSetCreationPanel } from './FulfillmentSetCreationPanel.tsx';
import { FulfillmentSetNameSearch } from './FulfillmentSetNameSearch.tsx';

interface FulfillmentSetDirectoryProps {
  fulfillmentSetPage: FulfillmentSetPage;
  stockLocations: readonly StockLocation[];
  storeId: string;
}

const FIRST_PAGE: number = 1;

export function FulfillmentSetDirectory({
  fulfillmentSetPage,
  stockLocations,
  storeId,
}: FulfillmentSetDirectoryProps): React.JSX.Element {
  const isLaterPage: boolean = fulfillmentSetPage.page > FIRST_PAGE;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section
        aria-labelledby="fulfillment-set-list-heading"
        className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200 lg:col-span-2"
      >
        <div className="space-y-1">
          <h2
            className="font-display text-xl font-bold"
            id="fulfillment-set-list-heading"
          >
            Fulfillment sets
          </h2>
          <p className="text-sm text-stone-600">
            Each fulfillment set is a way to get orders to shoppers, such as
            home delivery or store pickup, sorted by name.
          </p>
        </div>
        {fulfillmentSetPage.items.length === 0 ? (
          <p className="text-sm text-stone-600">
            {isLaterPage
              ? 'There are no more fulfillment sets.'
              : 'This store has no fulfillment sets yet. Create the first one.'}
          </p>
        ) : (
          <ul className="divide-y divide-stone-200">
            {fulfillmentSetPage.items.map(
              (fulfillmentSet: FulfillmentSet): React.JSX.Element => (
                <li
                  className="flex flex-wrap items-center justify-between gap-4 py-3"
                  key={fulfillmentSet.id}
                >
                  <Link
                    className="group flex min-w-0 flex-1 items-center gap-3"
                    href={buildFulfillmentSetHref(storeId, fulfillmentSet.id)}
                  >
                    <Truck
                      aria-hidden
                      className="size-5 shrink-0 text-pepper-600"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium break-all group-hover:text-purple-700">
                        {fulfillmentSet.name}
                      </span>
                      <span className="block text-xs break-all text-stone-500">
                        {fulfillmentSet.id}
                      </span>
                    </span>
                    <ChevronRight
                      aria-hidden
                      className="size-4 shrink-0 text-stone-400 group-hover:text-purple-700"
                    />
                  </Link>
                  <FulfillmentDeletionButton
                    action={deleteFulfillmentSet}
                    fields={{
                      fulfillmentSetId: fulfillmentSet.id,
                      storeId: fulfillmentSet.storeId,
                    }}
                    itemName={fulfillmentSet.name}
                    prompt={`Delete “${fulfillmentSet.name}” with its service zones, areas and shipping options?`}
                  />
                </li>
              ),
            )}
          </ul>
        )}
        <PageNavigation
          hasNextPage={
            fulfillmentSetPage.items.length === fulfillmentSetPage.pageSize
          }
          label="Fulfillment set pages"
          page={fulfillmentSetPage.page}
          path={buildStoreSectionHref(storeId, 'fulfillment-sets')}
        />
      </section>
      <div className="space-y-6 self-start">
        <section
          aria-labelledby="fulfillment-set-search-heading"
          className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200"
        >
          <h2
            className="font-display text-xl font-bold"
            id="fulfillment-set-search-heading"
          >
            Find a fulfillment set
          </h2>
          <FulfillmentSetNameSearch storeId={storeId} />
        </section>
        <section
          aria-labelledby="fulfillment-set-creation-heading"
          className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200"
        >
          <h2
            className="font-display text-xl font-bold"
            id="fulfillment-set-creation-heading"
          >
            New fulfillment set
          </h2>
          <FulfillmentSetCreationPanel
            stockLocations={stockLocations}
            storeId={storeId}
          />
        </section>
      </div>
    </div>
  );
}

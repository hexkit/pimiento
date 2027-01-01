import {
  type StockLocation,
  type StockLocationPage,
} from '@pimiento/backend-http';
import { ChevronRight, Warehouse } from 'lucide-react';
import Link from 'next/link';

import { PageNavigation } from '../../common/components/PageNavigation.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { deleteStockLocation } from '../actions/deleteStockLocation.ts';
import { buildStockLocationHref } from '../calculations/buildStockLocationHref.ts';
import { describeStockLocationAddress } from '../calculations/describeStockLocationAddress.ts';
import { FulfillmentDeletionButton } from './FulfillmentDeletionButton.tsx';
import { StockLocationForm } from './StockLocationForm.tsx';
import { StockLocationNameSearch } from './StockLocationNameSearch.tsx';

interface StockLocationDirectoryProps {
  stockLocationPage: StockLocationPage;
  storeId: string;
}

const FIRST_PAGE: number = 1;

export function StockLocationDirectory({
  stockLocationPage,
  storeId,
}: StockLocationDirectoryProps): React.JSX.Element {
  const isLaterPage: boolean = stockLocationPage.page > FIRST_PAGE;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section
        aria-labelledby="stock-location-list-heading"
        className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200 lg:col-span-2"
      >
        <div className="space-y-1">
          <h2
            className="font-display text-xl font-bold"
            id="stock-location-list-heading"
          >
            Stock locations
          </h2>
          <p className="text-sm text-stone-600">
            Each stock location is a place the goods of the store leave from,
            sorted by name. Each fulfillment set uses one.
          </p>
        </div>
        {stockLocationPage.items.length === 0 ? (
          <p className="text-sm text-stone-600">
            {isLaterPage
              ? 'There are no more stock locations.'
              : 'This store has no stock locations yet. Create the first one.'}
          </p>
        ) : (
          <ul className="divide-y divide-stone-200">
            {stockLocationPage.items.map(
              (stockLocation: StockLocation): React.JSX.Element => (
                <li
                  className="flex flex-wrap items-center justify-between gap-4 py-3"
                  key={stockLocation.id}
                >
                  <Link
                    className="group flex min-w-0 flex-1 items-center gap-3"
                    href={buildStockLocationHref(storeId, stockLocation.id)}
                  >
                    <Warehouse
                      aria-hidden
                      className="size-5 shrink-0 text-pepper-600"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium break-all group-hover:text-purple-700">
                        {stockLocation.name}
                      </span>
                      <span className="block text-xs break-all text-stone-500">
                        {describeStockLocationAddress(stockLocation.address)}
                      </span>
                    </span>
                    <ChevronRight
                      aria-hidden
                      className="size-4 shrink-0 text-stone-400 group-hover:text-purple-700"
                    />
                  </Link>
                  <FulfillmentDeletionButton
                    action={deleteStockLocation}
                    fields={{
                      stockLocationId: stockLocation.id,
                      storeId: stockLocation.storeId,
                    }}
                    itemName={stockLocation.name}
                    prompt={`Delete “${stockLocation.name}”?`}
                  />
                </li>
              ),
            )}
          </ul>
        )}
        <PageNavigation
          hasNextPage={
            stockLocationPage.items.length === stockLocationPage.pageSize
          }
          label="Stock location pages"
          page={stockLocationPage.page}
          path={buildStoreSectionHref(storeId, 'stock-locations')}
        />
      </section>
      <div className="space-y-6 self-start">
        <section
          aria-labelledby="stock-location-search-heading"
          className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200"
        >
          <h2
            className="font-display text-xl font-bold"
            id="stock-location-search-heading"
          >
            Find a stock location
          </h2>
          <StockLocationNameSearch storeId={storeId} />
        </section>
        <section
          aria-labelledby="stock-location-creation-heading"
          className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200"
        >
          <h2
            className="font-display text-xl font-bold"
            id="stock-location-creation-heading"
          >
            New stock location
          </h2>
          <StockLocationForm storeId={storeId} />
        </section>
      </div>
    </div>
  );
}

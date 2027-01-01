'use client';

import { type StockLocation } from '@pimiento/backend-http';
import { Warehouse } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';

import { LiveSearchField } from '../../common/components/LiveSearchField.tsx';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { searchStockLocationsByName } from '../actions/searchStockLocationsByName.ts';
import { buildStockLocationHref } from '../calculations/buildStockLocationHref.ts';
import { describeFulfillmentAdministrationFailure } from '../calculations/describeFulfillmentAdministrationFailure.ts';
import { MAXIMUM_STOCK_LOCATION_NAME_LENGTH } from '../models/fulfillmentAdministrationLimits.ts';

interface StockLocationNameSearchProps {
  storeId: string;
}

export function StockLocationNameSearch({
  storeId,
}: StockLocationNameSearchProps): React.JSX.Element {
  const searchStoreStockLocations: (
    nameLike: string,
  ) => Promise<HttpApiResult<StockLocation[]>> = useMemo(
    () => searchStockLocationsByName.bind(null, storeId),
    [storeId],
  );

  return (
    <LiveSearchField
      describeFailure={describeFulfillmentAdministrationFailure}
      describeNoMatch={(text: string): string =>
        `No stock location of this store has a name containing “${text}”.`
      }
      hint="Type at least 3 characters of the name to see the first 5 matches."
      label="Stock location name"
      listLabel="Matching stock locations"
      maxLength={MAXIMUM_STOCK_LOCATION_NAME_LENGTH}
      readItemKey={(stockLocation: StockLocation): string => stockLocation.id}
      renderItem={(stockLocation: StockLocation): React.JSX.Element => (
        <Link
          className="flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-purple-50"
          href={buildStockLocationHref(storeId, stockLocation.id)}
        >
          <Warehouse aria-hidden className="size-5 shrink-0 text-pepper-600" />
          <span className="font-medium break-all">{stockLocation.name}</span>
        </Link>
      )}
      search={searchStoreStockLocations}
    />
  );
}

'use client';

import { type FulfillmentSet } from '@pimiento/backend-http';
import { Truck } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';

import { LiveSearchField } from '../../common/components/LiveSearchField.tsx';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { searchFulfillmentSetsByName } from '../actions/searchFulfillmentSetsByName.ts';
import { buildFulfillmentSetHref } from '../calculations/buildFulfillmentSetHref.ts';
import { describeFulfillmentAdministrationFailure } from '../calculations/describeFulfillmentAdministrationFailure.ts';
import { MAXIMUM_FULFILLMENT_SET_NAME_LENGTH } from '../models/fulfillmentAdministrationLimits.ts';

interface FulfillmentSetNameSearchProps {
  storeId: string;
}

export function FulfillmentSetNameSearch({
  storeId,
}: FulfillmentSetNameSearchProps): React.JSX.Element {
  const searchStoreFulfillmentSets: (
    nameLike: string,
  ) => Promise<HttpApiResult<FulfillmentSet[]>> = useMemo(
    () => searchFulfillmentSetsByName.bind(null, storeId),
    [storeId],
  );

  return (
    <LiveSearchField
      describeFailure={describeFulfillmentAdministrationFailure}
      describeNoMatch={(text: string): string =>
        `No fulfillment set of this store has a name containing “${text}”.`
      }
      hint="Type at least 3 characters of the name to see the first 5 matches."
      label="Fulfillment set name"
      listLabel="Matching fulfillment sets"
      maxLength={MAXIMUM_FULFILLMENT_SET_NAME_LENGTH}
      readItemKey={(fulfillmentSet: FulfillmentSet): string =>
        fulfillmentSet.id
      }
      renderItem={(fulfillmentSet: FulfillmentSet): React.JSX.Element => (
        <Link
          className="flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-purple-50"
          href={buildFulfillmentSetHref(storeId, fulfillmentSet.id)}
        >
          <Truck aria-hidden className="size-5 shrink-0 text-pepper-600" />
          <span className="font-medium break-all">{fulfillmentSet.name}</span>
        </Link>
      )}
      search={searchStoreFulfillmentSets}
    />
  );
}

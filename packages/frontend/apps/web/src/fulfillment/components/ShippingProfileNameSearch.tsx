'use client';

import { type ShippingProfile } from '@pimiento/backend-http';
import { Package } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';

import { LiveSearchField } from '../../common/components/LiveSearchField.tsx';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { searchShippingProfilesByName } from '../actions/searchShippingProfilesByName.ts';
import { buildShippingProfileHref } from '../calculations/buildShippingProfileHref.ts';
import { describeFulfillmentAdministrationFailure } from '../calculations/describeFulfillmentAdministrationFailure.ts';
import { MAXIMUM_SHIPPING_PROFILE_NAME_LENGTH } from '../models/fulfillmentAdministrationLimits.ts';

interface ShippingProfileNameSearchProps {
  storeId: string;
}

export function ShippingProfileNameSearch({
  storeId,
}: ShippingProfileNameSearchProps): React.JSX.Element {
  const searchStoreShippingProfiles: (
    nameLike: string,
  ) => Promise<HttpApiResult<ShippingProfile[]>> = useMemo(
    () => searchShippingProfilesByName.bind(null, storeId),
    [storeId],
  );

  return (
    <LiveSearchField
      describeFailure={describeFulfillmentAdministrationFailure}
      describeNoMatch={(text: string): string =>
        `No shipping profile of this store has a name containing “${text}”.`
      }
      hint="Type at least 3 characters of the name to see the first 5 matches."
      label="Shipping profile name"
      listLabel="Matching shipping profiles"
      maxLength={MAXIMUM_SHIPPING_PROFILE_NAME_LENGTH}
      readItemKey={(shippingProfile: ShippingProfile): string =>
        shippingProfile.id
      }
      renderItem={(shippingProfile: ShippingProfile): React.JSX.Element => (
        <Link
          className="flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-purple-50"
          href={buildShippingProfileHref(storeId, shippingProfile.id)}
        >
          <Package aria-hidden className="size-5 shrink-0 text-pepper-600" />
          <span className="font-medium break-all">{shippingProfile.name}</span>
        </Link>
      )}
      search={searchStoreShippingProfiles}
    />
  );
}

import { type ShippingProfilePage } from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { ShippingProfileDirectory } from '../../../../../../fulfillment/components/ShippingProfileDirectory.tsx';
import { SHIPPING_PROFILE_PAGE_SIZE } from '../../../../../../fulfillment/models/fulfillmentAdministrationLimits.ts';
import { searchShippingProfiles } from '../../../../../../fulfillment/server/shippingProfileHttpApi.ts';
import { type HttpApiResult } from '../../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../../sessions/server/runWithSessionToken.ts';
import { readPageNumber } from '../../../../../../stores/calculations/readPageNumber.ts';
import { readStoreAdministrationResult } from '../../../../../../stores/server/readStoreAdministrationResult.ts';

export const metadata: Metadata = {
  title: 'Shipping profiles',
};

export default async function AdminStoreShippingProfilesPage({
  params,
  searchParams,
}: PageProps<'/admin/stores/[storeId]/shipping-profiles'>): Promise<React.JSX.Element> {
  const [{ storeId }, { page: pageParameter }] = await Promise.all([
    params,
    searchParams,
  ]);
  const page: number = readPageNumber(pageParameter);
  const result: HttpApiResult<ShippingProfilePage> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<ShippingProfilePage>> =>
      searchShippingProfiles(accessToken, storeId, {
        page,
        pageSize: SHIPPING_PROFILE_PAGE_SIZE,
      }),
  );

  return (
    <ShippingProfileDirectory
      shippingProfilePage={readStoreAdministrationResult(result)}
      storeId={storeId}
    />
  );
}

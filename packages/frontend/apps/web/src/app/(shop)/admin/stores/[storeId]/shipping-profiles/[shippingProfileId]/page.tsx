import { type ShippingProfile } from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { ShippingProfileOverview } from '../../../../../../../fulfillment/components/ShippingProfileOverview.tsx';
import { findShippingProfile } from '../../../../../../../fulfillment/server/findShippingProfile.ts';
import { readFulfillmentAdministrationResult } from '../../../../../../../fulfillment/server/readFulfillmentAdministrationResult.ts';
import { type HttpApiResult } from '../../../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';

export const metadata: Metadata = {
  title: 'Shipping profile',
};

export default async function AdminShippingProfilePage({
  params,
}: PageProps<'/admin/stores/[storeId]/shipping-profiles/[shippingProfileId]'>): Promise<React.JSX.Element> {
  const { shippingProfileId, storeId } = await params;
  const result: HttpApiResult<ShippingProfile> = await runWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<ShippingProfile>> =>
      findShippingProfile(accessToken, storeId, shippingProfileId),
  );

  return (
    <ShippingProfileOverview
      shippingProfile={readFulfillmentAdministrationResult(result)}
    />
  );
}

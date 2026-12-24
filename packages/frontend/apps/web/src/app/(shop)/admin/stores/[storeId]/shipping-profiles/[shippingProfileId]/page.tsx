import {
  type CurrencyList,
  type ShippingOptionPage,
  type ShippingProfile,
} from '@pimiento/backend-http';
import { type Metadata } from 'next';

import { listCurrencies } from '../../../../../../../currencies/server/currencyHttpApi.ts';
import { ShippingProfileOverview } from '../../../../../../../fulfillment/components/ShippingProfileOverview.tsx';
import { SHIPPING_OPTION_PAGE_SIZE } from '../../../../../../../fulfillment/models/fulfillmentAdministrationLimits.ts';
import { type ServiceZoneChoice } from '../../../../../../../fulfillment/models/ServiceZoneChoice.ts';
import { findShippingProfile } from '../../../../../../../fulfillment/server/findShippingProfile.ts';
import { listServiceZoneChoices } from '../../../../../../../fulfillment/server/listServiceZoneChoices.ts';
import { readFulfillmentAdministrationResult } from '../../../../../../../fulfillment/server/readFulfillmentAdministrationResult.ts';
import { searchShippingOptions } from '../../../../../../../fulfillment/server/shippingOptionHttpApi.ts';
import { combineHttpApiResults } from '../../../../../../../http/calculations/combineHttpApiResults.ts';
import { type HttpApiResult } from '../../../../../../../http/models/HttpApiResult.ts';
import { runWithSessionToken } from '../../../../../../../sessions/server/runWithSessionToken.ts';
import { readPageNumber } from '../../../../../../../stores/calculations/readPageNumber.ts';

export const metadata: Metadata = {
  title: 'Shipping profile',
};

type ShippingProfilePageValues = [
  ShippingProfile,
  ShippingOptionPage,
  ServiceZoneChoice[],
  CurrencyList,
];

export default async function AdminShippingProfilePage({
  params,
  searchParams,
}: PageProps<'/admin/stores/[storeId]/shipping-profiles/[shippingProfileId]'>): Promise<React.JSX.Element> {
  const [{ shippingProfileId, storeId }, { page: pageParameter }] =
    await Promise.all([params, searchParams]);
  const page: number = readPageNumber(pageParameter);
  const result: HttpApiResult<ShippingProfilePageValues> =
    await runWithSessionToken(
      async (
        accessToken: string,
      ): Promise<HttpApiResult<ShippingProfilePageValues>> =>
        combineHttpApiResults<ShippingProfilePageValues>(
          await Promise.all([
            findShippingProfile(accessToken, storeId, shippingProfileId),
            searchShippingOptions(accessToken, storeId, shippingProfileId, {
              page,
              pageSize: SHIPPING_OPTION_PAGE_SIZE,
            }),
            listServiceZoneChoices(accessToken, storeId),
            listCurrencies(accessToken),
          ]),
        ),
    );
  const [
    shippingProfile,
    shippingOptionPage,
    serviceZoneChoices,
    { currencies },
  ]: ShippingProfilePageValues = readFulfillmentAdministrationResult(result);

  return (
    <ShippingProfileOverview
      currencies={currencies}
      serviceZoneChoices={serviceZoneChoices}
      shippingOptionPage={shippingOptionPage}
      shippingProfile={shippingProfile}
    />
  );
}

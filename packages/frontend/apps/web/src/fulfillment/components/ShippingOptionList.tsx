import {
  type Currency,
  type ShippingOption,
  type ShippingOptionPage,
  type ShippingOptionPrice,
  type ShippingProfile,
} from '@pimiento/backend-http';
import { Truck } from 'lucide-react';

import { PageNavigation } from '../../common/components/PageNavigation.tsx';
import { deleteShippingOption } from '../actions/deleteShippingOption.ts';
import { buildShippingProfileHref } from '../calculations/buildShippingProfileHref.ts';
import { describeServiceZoneChoice } from '../calculations/describeServiceZoneChoice.ts';
import { formatPriceAmount } from '../calculations/formatPriceAmount.ts';
import { type ServiceZoneChoice } from '../models/ServiceZoneChoice.ts';
import { FulfillmentDeletionButton } from './FulfillmentDeletionButton.tsx';
import { ShippingOptionForm } from './ShippingOptionForm.tsx';

interface ShippingOptionListProps {
  currencies: readonly Currency[];
  serviceZoneChoices: readonly ServiceZoneChoice[];
  shippingOptionPage: ShippingOptionPage;
  shippingProfile: ShippingProfile;
}

const FIRST_PAGE: number = 1;

export function ShippingOptionList({
  currencies,
  serviceZoneChoices,
  shippingOptionPage,
  shippingProfile,
}: ShippingOptionListProps): React.JSX.Element {
  const serviceZoneNamesById: ReadonlyMap<string, string> = new Map(
    serviceZoneChoices.map(
      (serviceZoneChoice: ServiceZoneChoice): [string, string] => [
        serviceZoneChoice.id,
        describeServiceZoneChoice(serviceZoneChoice),
      ],
    ),
  );

  return (
    <>
      {shippingOptionPage.items.length === 0 ? (
        <p className="text-sm text-stone-600">
          {shippingOptionPage.page > FIRST_PAGE
            ? 'There are no more shipping options.'
            : 'This shipping profile has no shipping options yet.'}
        </p>
      ) : (
        <ul className="divide-y divide-stone-200">
          {shippingOptionPage.items.map(
            (shippingOption: ShippingOption): React.JSX.Element => (
              <li className="space-y-3 py-3" key={shippingOption.id}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Truck
                      aria-hidden
                      className="size-5 shrink-0 text-pepper-600"
                    />
                    <div className="min-w-0">
                      <p className="font-medium break-all">
                        {shippingOption.name}
                      </p>
                      <p className="text-xs break-all text-stone-500">
                        {serviceZoneNamesById.get(
                          shippingOption.serviceZoneId,
                        ) ?? shippingOption.serviceZoneId}
                      </p>
                      <ul
                        aria-label={`Prices of ${shippingOption.name}`}
                        className="mt-1 flex flex-wrap gap-1.5"
                      >
                        {shippingOption.priceSet.prices.map(
                          (
                            price: ShippingOptionPrice,
                            index: number,
                          ): React.JSX.Element => (
                            <li
                              className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-900"
                              key={`${price.currencyCode}-${String(index)}`}
                            >
                              {formatPriceAmount(price)}{' '}
                              {price.currencyCode.toUpperCase()}
                            </li>
                          ),
                        )}
                      </ul>
                    </div>
                  </div>
                  <FulfillmentDeletionButton
                    action={deleteShippingOption}
                    fields={{
                      shippingOptionId: shippingOption.id,
                      shippingProfileId: shippingOption.shippingProfileId,
                      storeId: shippingOption.storeId,
                    }}
                    itemName={shippingOption.name}
                    prompt={`Delete “${shippingOption.name}” with its prices?`}
                  />
                </div>
                <details>
                  <summary className="cursor-pointer text-sm font-semibold text-purple-700 hover:text-purple-900">
                    Edit {shippingOption.name}
                  </summary>
                  <div className="mt-3 rounded-2xl bg-stone-50 p-4">
                    <ShippingOptionForm
                      currencies={currencies}
                      serviceZoneChoices={serviceZoneChoices}
                      shippingOption={shippingOption}
                      shippingProfile={shippingProfile}
                    />
                  </div>
                </details>
              </li>
            ),
          )}
        </ul>
      )}
      <PageNavigation
        hasNextPage={
          shippingOptionPage.items.length === shippingOptionPage.pageSize
        }
        label="Shipping option pages"
        page={shippingOptionPage.page}
        path={buildShippingProfileHref(
          shippingProfile.storeId,
          shippingProfile.id,
        )}
      />
    </>
  );
}

import {
  type Currency,
  type ShippingOptionPage,
  type ShippingProfile,
} from '@pimiento/backend-http';

import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { type ServiceZoneChoice } from '../models/ServiceZoneChoice.ts';
import { FulfillmentBreadcrumbs } from './FulfillmentBreadcrumbs.tsx';
import { ShippingOptionCreationPanel } from './ShippingOptionCreationPanel.tsx';
import { ShippingOptionList } from './ShippingOptionList.tsx';
import { ShippingProfileRenameForm } from './ShippingProfileRenameForm.tsx';

interface ShippingProfileOverviewProps {
  currencies: readonly Currency[];
  serviceZoneChoices: readonly ServiceZoneChoice[];
  shippingOptionPage: ShippingOptionPage;
  shippingProfile: ShippingProfile;
}

export function ShippingProfileOverview({
  currencies,
  serviceZoneChoices,
  shippingOptionPage,
  shippingProfile,
}: ShippingProfileOverviewProps): React.JSX.Element {
  return (
    <div className="space-y-6">
      <FulfillmentBreadcrumbs
        breadcrumbs={[
          {
            href: buildStoreSectionHref(
              shippingProfile.storeId,
              'shipping-profiles',
            ),
            label: 'Shipping profiles',
          },
          { href: undefined, label: shippingProfile.name },
        ]}
      />
      <section
        aria-labelledby="shipping-profile-heading"
        className="max-w-xl space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200"
      >
        <div className="space-y-1">
          <p className="text-sm font-semibold tracking-wide text-pepper-700 uppercase">
            Shipping profile
          </p>
          <h2
            className="font-display text-xl font-bold break-all"
            id="shipping-profile-heading"
          >
            {shippingProfile.name}
          </h2>
          <p className="text-xs break-all text-stone-500">
            {shippingProfile.id}
          </p>
        </div>
        <ShippingProfileRenameForm shippingProfile={shippingProfile} />
      </section>
      <div className="grid gap-6 lg:grid-cols-3">
        <section
          aria-labelledby="shipping-option-list-heading"
          className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200 lg:col-span-2"
        >
          <div className="space-y-1">
            <h2
              className="font-display text-xl font-bold"
              id="shipping-option-list-heading"
            >
              Shipping options
            </h2>
            <p className="text-sm text-stone-600">
              Each shipping option delivers to a service zone at its own prices,
              sorted by name.
            </p>
          </div>
          <ShippingOptionList
            currencies={currencies}
            serviceZoneChoices={serviceZoneChoices}
            shippingOptionPage={shippingOptionPage}
            shippingProfile={shippingProfile}
          />
        </section>
        <section
          aria-labelledby="shipping-option-creation-heading"
          className="space-y-4 self-start rounded-3xl bg-white p-6 ring-1 ring-stone-200"
        >
          <h2
            className="font-display text-xl font-bold"
            id="shipping-option-creation-heading"
          >
            New shipping option
          </h2>
          <ShippingOptionCreationPanel
            currencies={currencies}
            serviceZoneChoices={serviceZoneChoices}
            shippingProfile={shippingProfile}
          />
        </section>
      </div>
    </div>
  );
}

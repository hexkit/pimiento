import { type ShippingProfile } from '@pimiento/backend-http';

import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { FulfillmentBreadcrumbs } from './FulfillmentBreadcrumbs.tsx';
import { ShippingProfileRenameForm } from './ShippingProfileRenameForm.tsx';

interface ShippingProfileOverviewProps {
  shippingProfile: ShippingProfile;
}

export function ShippingProfileOverview({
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
    </div>
  );
}

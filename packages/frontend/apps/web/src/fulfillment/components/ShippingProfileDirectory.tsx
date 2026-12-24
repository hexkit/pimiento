import {
  type ShippingProfile,
  type ShippingProfilePage,
} from '@pimiento/backend-http';
import { ChevronRight, Package } from 'lucide-react';
import Link from 'next/link';

import { PageNavigation } from '../../common/components/PageNavigation.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { deleteShippingProfile } from '../actions/deleteShippingProfile.ts';
import { buildShippingProfileHref } from '../calculations/buildShippingProfileHref.ts';
import { FulfillmentDeletionButton } from './FulfillmentDeletionButton.tsx';
import { ShippingProfileCreationForm } from './ShippingProfileCreationForm.tsx';
import { ShippingProfileNameSearch } from './ShippingProfileNameSearch.tsx';

interface ShippingProfileDirectoryProps {
  shippingProfilePage: ShippingProfilePage;
  storeId: string;
}

const FIRST_PAGE: number = 1;

export function ShippingProfileDirectory({
  shippingProfilePage,
  storeId,
}: ShippingProfileDirectoryProps): React.JSX.Element {
  const isLaterPage: boolean = shippingProfilePage.page > FIRST_PAGE;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section
        aria-labelledby="shipping-profile-list-heading"
        className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200 lg:col-span-2"
      >
        <div className="space-y-1">
          <h2
            className="font-display text-xl font-bold"
            id="shipping-profile-list-heading"
          >
            Shipping profiles
          </h2>
          <p className="text-sm text-stone-600">
            Each shipping profile is a way to ship products, such as standard or
            fragile, sorted by name.
          </p>
        </div>
        {shippingProfilePage.items.length === 0 ? (
          <p className="text-sm text-stone-600">
            {isLaterPage
              ? 'There are no more shipping profiles.'
              : 'This store has no shipping profiles yet. Create the first one.'}
          </p>
        ) : (
          <ul className="divide-y divide-stone-200">
            {shippingProfilePage.items.map(
              (shippingProfile: ShippingProfile): React.JSX.Element => (
                <li
                  className="flex flex-wrap items-center justify-between gap-4 py-3"
                  key={shippingProfile.id}
                >
                  <Link
                    className="group flex min-w-0 flex-1 items-center gap-3"
                    href={buildShippingProfileHref(storeId, shippingProfile.id)}
                  >
                    <Package
                      aria-hidden
                      className="size-5 shrink-0 text-pepper-600"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium break-all group-hover:text-purple-700">
                        {shippingProfile.name}
                      </span>
                      <span className="block text-xs break-all text-stone-500">
                        {shippingProfile.id}
                      </span>
                    </span>
                    <ChevronRight
                      aria-hidden
                      className="size-4 shrink-0 text-stone-400 group-hover:text-purple-700"
                    />
                  </Link>
                  <FulfillmentDeletionButton
                    action={deleteShippingProfile}
                    fields={{
                      shippingProfileId: shippingProfile.id,
                      storeId: shippingProfile.storeId,
                    }}
                    itemName={shippingProfile.name}
                    prompt={`Delete “${shippingProfile.name}” with its shipping options?`}
                  />
                </li>
              ),
            )}
          </ul>
        )}
        <PageNavigation
          hasNextPage={
            shippingProfilePage.items.length === shippingProfilePage.pageSize
          }
          label="Shipping profile pages"
          page={shippingProfilePage.page}
          path={buildStoreSectionHref(storeId, 'shipping-profiles')}
        />
      </section>
      <div className="space-y-6 self-start">
        <section
          aria-labelledby="shipping-profile-search-heading"
          className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200"
        >
          <h2
            className="font-display text-xl font-bold"
            id="shipping-profile-search-heading"
          >
            Find a shipping profile
          </h2>
          <ShippingProfileNameSearch storeId={storeId} />
        </section>
        <section
          aria-labelledby="shipping-profile-creation-heading"
          className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200"
        >
          <h2
            className="font-display text-xl font-bold"
            id="shipping-profile-creation-heading"
          >
            New shipping profile
          </h2>
          <ShippingProfileCreationForm storeId={storeId} />
        </section>
      </div>
    </div>
  );
}

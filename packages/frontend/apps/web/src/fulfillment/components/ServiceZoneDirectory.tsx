import {
  type FulfillmentSet,
  type ServiceZone,
  type ServiceZonePage,
  type StockLocation,
} from '@pimiento/backend-http';
import { ChevronRight, MapPinned } from 'lucide-react';
import Link from 'next/link';

import { Breadcrumbs } from '../../common/components/Breadcrumbs.tsx';
import { PageNavigation } from '../../common/components/PageNavigation.tsx';
import { Panel } from '../../common/components/Panel.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { deleteServiceZone } from '../actions/deleteServiceZone.ts';
import { buildFulfillmentSetHref } from '../calculations/buildFulfillmentSetHref.ts';
import { buildServiceZoneHref } from '../calculations/buildServiceZoneHref.ts';
import { FulfillmentDeletionButton } from './FulfillmentDeletionButton.tsx';
import { FulfillmentSetStockLocationForm } from './FulfillmentSetStockLocationForm.tsx';
import { ServiceZoneCreationForm } from './ServiceZoneCreationForm.tsx';

interface ServiceZoneDirectoryProps {
  fulfillmentSet: FulfillmentSet;
  serviceZonePage: ServiceZonePage;
  stockLocations: readonly StockLocation[];
}

const FIRST_PAGE: number = 1;

export function ServiceZoneDirectory({
  fulfillmentSet,
  serviceZonePage,
  stockLocations,
}: ServiceZoneDirectoryProps): React.JSX.Element {
  const isLaterPage: boolean = serviceZonePage.page > FIRST_PAGE;

  return (
    <div className="space-y-6">
      <Breadcrumbs
        breadcrumbs={[
          {
            href: buildStoreSectionHref(
              fulfillmentSet.storeId,
              'fulfillment-sets',
            ),
            label: 'Fulfillment sets',
          },
          { href: undefined, label: fulfillmentSet.name },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <section
          aria-labelledby="service-zone-list-heading"
          className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200 lg:col-span-2"
        >
          <div className="space-y-1">
            <p className="text-sm font-semibold tracking-wide text-pepper-700 uppercase">
              Fulfillment set
            </p>
            <h2
              className="font-display text-xl font-bold break-all"
              id="service-zone-list-heading"
            >
              {fulfillmentSet.name}
            </h2>
            <p className="text-sm text-stone-600">
              Each service zone groups the areas this fulfillment set reaches,
              sorted by name.
            </p>
          </div>
          {serviceZonePage.items.length === 0 ? (
            <p className="text-sm text-stone-600">
              {isLaterPage
                ? 'There are no more service zones.'
                : 'This fulfillment set has no service zones yet. Create the first one.'}
            </p>
          ) : (
            <ul className="divide-y divide-stone-200">
              {serviceZonePage.items.map(
                (serviceZone: ServiceZone): React.JSX.Element => (
                  <li
                    className="flex flex-wrap items-center justify-between gap-4 py-3"
                    key={serviceZone.id}
                  >
                    <Link
                      className="group flex min-w-0 flex-1 items-center gap-3"
                      href={buildServiceZoneHref(
                        fulfillmentSet.storeId,
                        fulfillmentSet.id,
                        serviceZone.id,
                      )}
                    >
                      <MapPinned
                        aria-hidden
                        className="size-5 shrink-0 text-pepper-600"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium break-all group-hover:text-purple-700">
                          {serviceZone.name}
                        </span>
                        <span className="block text-xs break-all text-stone-500">
                          {serviceZone.id}
                        </span>
                      </span>
                      <ChevronRight
                        aria-hidden
                        className="size-4 shrink-0 text-stone-400 group-hover:text-purple-700"
                      />
                    </Link>
                    <FulfillmentDeletionButton
                      action={deleteServiceZone}
                      fields={{
                        fulfillmentSetId: fulfillmentSet.id,
                        serviceZoneId: serviceZone.id,
                        storeId: fulfillmentSet.storeId,
                      }}
                      itemName={serviceZone.name}
                      prompt={`Delete “${serviceZone.name}” with its areas and shipping options?`}
                    />
                  </li>
                ),
              )}
            </ul>
          )}
          <PageNavigation
            hasNextPage={
              serviceZonePage.items.length === serviceZonePage.pageSize
            }
            label="Service zone pages"
            page={serviceZonePage.page}
            path={buildFulfillmentSetHref(
              fulfillmentSet.storeId,
              fulfillmentSet.id,
            )}
          />
        </section>
        <div className="space-y-6 self-start">
          <Panel
            description="Where the goods of this fulfillment set leave from."
            heading="Stock location"
          >
            <FulfillmentSetStockLocationForm
              fulfillmentSet={fulfillmentSet}
              stockLocations={stockLocations}
            />
          </Panel>
          <section
            aria-labelledby="service-zone-creation-heading"
            className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200"
          >
            <h2
              className="font-display text-xl font-bold"
              id="service-zone-creation-heading"
            >
              New service zone
            </h2>
            <ServiceZoneCreationForm
              fulfillmentSetId={fulfillmentSet.id}
              storeId={fulfillmentSet.storeId}
            />
          </section>
        </div>
      </div>
    </div>
  );
}

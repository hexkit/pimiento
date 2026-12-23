import {
  type FulfillmentSet,
  type GeoZone,
  type GeoZonePage,
  type ServiceZone,
} from '@pimiento/backend-http';

import { PageNavigation } from '../../common/components/PageNavigation.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { deleteGeoZone } from '../actions/deleteGeoZone.ts';
import { buildFulfillmentSetHref } from '../calculations/buildFulfillmentSetHref.ts';
import { buildServiceZoneHref } from '../calculations/buildServiceZoneHref.ts';
import { describeGeoZone } from '../calculations/describeGeoZone.ts';
import { type GeoZoneDescription } from '../models/GeoZoneDescription.ts';
import { type ServiceZonePath } from '../models/ServiceZonePath.ts';
import { FulfillmentBreadcrumbs } from './FulfillmentBreadcrumbs.tsx';
import { FulfillmentDeletionButton } from './FulfillmentDeletionButton.tsx';
import { GeoZoneAdditionForm } from './GeoZoneAdditionForm.tsx';

interface GeoZoneDirectoryProps {
  fulfillmentSet: FulfillmentSet;
  geoZonePage: GeoZonePage;
  serviceZone: ServiceZone;
}

const FIRST_PAGE: number = 1;

export function GeoZoneDirectory({
  fulfillmentSet,
  geoZonePage,
  serviceZone,
}: GeoZoneDirectoryProps): React.JSX.Element {
  const isLaterPage: boolean = geoZonePage.page > FIRST_PAGE;
  const serviceZonePath: ServiceZonePath = {
    fulfillmentSetId: fulfillmentSet.id,
    serviceZoneId: serviceZone.id,
    storeId: fulfillmentSet.storeId,
  };

  return (
    <div className="space-y-6">
      <FulfillmentBreadcrumbs
        breadcrumbs={[
          {
            href: buildStoreSectionHref(
              fulfillmentSet.storeId,
              'fulfillment-sets',
            ),
            label: 'Fulfillment sets',
          },
          {
            href: buildFulfillmentSetHref(
              fulfillmentSet.storeId,
              fulfillmentSet.id,
            ),
            label: fulfillmentSet.name,
          },
          { href: undefined, label: serviceZone.name },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <section
          aria-labelledby="geo-zone-list-heading"
          className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200 lg:col-span-2"
        >
          <div className="space-y-1">
            <p className="text-sm font-semibold tracking-wide text-pepper-700 uppercase">
              Service zone
            </p>
            <h2
              className="font-display text-xl font-bold break-all"
              id="geo-zone-list-heading"
            >
              {serviceZone.name}
            </h2>
            <p className="text-sm text-stone-600">
              The countries, regions, cities and postal codes this service zone
              covers, oldest first.
            </p>
          </div>
          {geoZonePage.items.length === 0 ? (
            <p className="text-sm text-stone-600">
              {isLaterPage
                ? 'There are no more areas.'
                : 'This service zone covers no areas yet. Add the first ones.'}
            </p>
          ) : (
            <ul className="divide-y divide-stone-200">
              {geoZonePage.items.map((geoZone: GeoZone): React.JSX.Element => {
                const description: GeoZoneDescription =
                  describeGeoZone(geoZone);

                return (
                  <li
                    className="flex flex-wrap items-center justify-between gap-4 py-3"
                    key={geoZone.id}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="w-24 shrink-0 rounded-full bg-lime-100 px-2.5 py-1 text-center text-xs font-semibold text-lime-900">
                        {description.kind}
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium break-all">
                          {description.label}
                        </p>
                        {description.place === undefined ? null : (
                          <p className="text-xs break-all text-stone-500">
                            {description.place}
                          </p>
                        )}
                      </div>
                    </div>
                    <FulfillmentDeletionButton
                      action={deleteGeoZone}
                      fields={{ ...serviceZonePath, geoZoneId: geoZone.id }}
                      itemName={description.label}
                      prompt={`Stop covering “${description.label}” in this service zone?`}
                    />
                  </li>
                );
              })}
            </ul>
          )}
          <PageNavigation
            hasNextPage={geoZonePage.items.length === geoZonePage.pageSize}
            label="Area pages"
            page={geoZonePage.page}
            path={buildServiceZoneHref(
              fulfillmentSet.storeId,
              fulfillmentSet.id,
              serviceZone.id,
            )}
          />
        </section>
        <section
          aria-labelledby="geo-zone-addition-heading"
          className="space-y-4 self-start rounded-3xl bg-white p-6 ring-1 ring-stone-200"
        >
          <h2
            className="font-display text-xl font-bold"
            id="geo-zone-addition-heading"
          >
            Add areas
          </h2>
          <GeoZoneAdditionForm serviceZonePath={serviceZonePath} />
        </section>
      </div>
    </div>
  );
}

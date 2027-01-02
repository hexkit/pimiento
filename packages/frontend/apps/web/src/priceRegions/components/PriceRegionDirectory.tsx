import {
  type Currency,
  type PriceRegion,
  type PriceRegionPage,
} from '@pimiento/backend-http';
import { Globe } from 'lucide-react';

import { findCountryName } from '../../common/calculations/findCountryName.ts';
import { PageNavigation } from '../../common/components/PageNavigation.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { PriceRegionCreationPanel } from './PriceRegionCreationPanel.tsx';
import { PriceRegionDeletionButton } from './PriceRegionDeletionButton.tsx';
import { PriceRegionForm } from './PriceRegionForm.tsx';

interface PriceRegionDirectoryProps {
  currencies: readonly Currency[];
  priceRegionPage: PriceRegionPage;
  storeId: string;
}

const FIRST_PAGE: number = 1;

export function PriceRegionDirectory({
  currencies,
  priceRegionPage,
  storeId,
}: PriceRegionDirectoryProps): React.JSX.Element {
  const isLaterPage: boolean = priceRegionPage.page > FIRST_PAGE;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section
        aria-labelledby="price-region-list-heading"
        className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200 lg:col-span-2"
      >
        <div className="space-y-1">
          <h2
            className="font-display text-xl font-bold"
            id="price-region-list-heading"
          >
            Price regions
          </h2>
          <p className="text-sm text-stone-600">
            Each price region sets the currency of a group of countries, and
            whether the prices there include taxes. A country can be in only
            one.
          </p>
        </div>
        {priceRegionPage.items.length === 0 ? (
          <p className="text-sm text-stone-600">
            {isLaterPage
              ? 'There are no more price regions.'
              : 'This store has no price regions yet. Create the first one.'}
          </p>
        ) : (
          <ul className="divide-y divide-stone-200">
            {priceRegionPage.items.map(
              (priceRegion: PriceRegion): React.JSX.Element => (
                <li className="space-y-3 py-3" key={priceRegion.id}>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <Globe
                        aria-hidden
                        className="size-5 shrink-0 text-pepper-600"
                      />
                      <div className="min-w-0">
                        <p className="font-medium break-all">
                          {priceRegion.name}
                        </p>
                        <p className="text-xs break-all text-stone-500">
                          {`${priceRegion.currencyCode.toUpperCase()} · ${priceRegion.pricesIncludeTax ? 'Prices include taxes' : 'Taxes are added to the prices'}`}
                        </p>
                        <ul
                          aria-label={`Countries of ${priceRegion.name}`}
                          className="mt-1 flex flex-wrap gap-1.5"
                        >
                          {priceRegion.countryCodes.map(
                            (countryCode: string): React.JSX.Element => (
                              <li
                                className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-900"
                                key={countryCode}
                              >
                                {findCountryName(countryCode)}
                              </li>
                            ),
                          )}
                        </ul>
                      </div>
                    </div>
                    <PriceRegionDeletionButton priceRegion={priceRegion} />
                  </div>
                  <details>
                    <summary className="cursor-pointer text-sm font-semibold wrap-anywhere text-purple-700 hover:text-purple-900">
                      Edit {priceRegion.name}
                    </summary>
                    <div className="mt-3 rounded-2xl bg-stone-50 p-4">
                      <PriceRegionForm
                        currencies={currencies}
                        priceRegion={priceRegion}
                        storeId={storeId}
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
            priceRegionPage.items.length === priceRegionPage.pageSize
          }
          label="Price region pages"
          page={priceRegionPage.page}
          path={buildStoreSectionHref(storeId, 'price-regions')}
        />
      </section>
      <section
        aria-labelledby="price-region-creation-heading"
        className="space-y-4 self-start rounded-3xl bg-white p-6 ring-1 ring-stone-200"
      >
        <h2
          className="font-display text-xl font-bold"
          id="price-region-creation-heading"
        >
          New price region
        </h2>
        <PriceRegionCreationPanel currencies={currencies} storeId={storeId} />
      </section>
    </div>
  );
}

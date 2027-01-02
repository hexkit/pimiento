import { type CreateGeoZone } from '@pimiento/backend-fulfillment-grpc';
import { ProductStatus } from '@pimiento/backend-product-grpc';

import { buildCountryGeoZones } from '../../fulfillment/calculations/buildCountryGeoZones.js';
import { SPAIN_TAX_SETUP } from '../../taxes/data/spainTaxSetup.js';
import { type SeedStore } from '../models/SeedStore.js';

const EDINBURGH_GEO_ZONES: readonly CreateGeoZone[] = [
  {
    zone: {
      $case: 'city',
      city: { city: 'Edinburgh', countryCode: 'GB', provinceCode: 'EDH' },
    },
  },
  {
    zone: {
      $case: 'zip',
      zip: {
        city: 'Musselburgh',
        countryCode: 'GB',
        provinceCode: 'ELN',
        zip: 'EH21 7AA',
      },
    },
  },
];

export const PAPER_LANTERN_STORE: SeedStore = {
  catalog: {
    categories: [
      { children: [], handle: 'lighting', name: 'Lighting' },
      {
        children: [
          {
            children: [],
            handle: 'notebooks',
            name: 'Notebooks',
            taxClassName: 'Notebooks',
          },
          { children: [], handle: 'prints', name: 'Prints' },
        ],
        handle: 'paper',
        name: 'Paper',
      },
    ],
    products: [
      {
        categoryHandles: ['lighting'],
        centsByCurrency: { eur: 6_900n, gbp: 5_900n, usd: 7_500n },
        description:
          'A folded paper shade that packs flat and opens around any E27 bulb.',
        exclusiveOptions: [{ title: 'Diameter', values: ['30 cm', '45 cm'] }],
        handle: 'moon-paper-shade',
        material: 'Washi paper',
        originCountry: 'JP',
        sharedOptions: [],
        shippingProfileName: 'Fragile',
        skuPrefix: 'PL-MOON',
        status: ProductStatus.PRODUCT_STATUS_PUBLISHED,
        subtitle: 'Folded washi lampshade',
        tags: ['handmade'],
        title: 'Moon Paper Shade',
        type: 'Homeware',
        weight: 210,
      },
      {
        categoryHandles: ['paper', 'notebooks'],
        centsByCurrency: { eur: 1_600n, gbp: 1_400n, usd: 1_800n },
        description: 'A thread-bound notebook that lies flat on every page.',
        exclusiveOptions: [
          { title: 'Ruling', values: ['Blank', 'Dotted', 'Lined'] },
        ],
        handle: 'harvest-notebook',
        material: 'Recycled paper',
        originCountry: 'GB',
        sharedOptions: [{ title: 'Format', values: ['A5', 'A6'] }],
        shippingProfileName: 'Flat mail',
        skuPrefix: 'PL-HARVEST',
        status: ProductStatus.PRODUCT_STATUS_PUBLISHED,
        subtitle: 'Thread-bound, 160 pages',
        tags: ['recycled', 'gift'],
        title: 'Harvest Notebook',
        type: 'Stationery',
        weight: 180,
      },
      {
        categoryHandles: ['paper', 'prints'],
        centsByCurrency: { eur: 3_500n, gbp: 3_000n, usd: 3_800n },
        description:
          'A two-colour risograph of the Forth Bridge, printed in Leith.',
        exclusiveOptions: [],
        handle: 'forth-bridge-print',
        material: 'Cotton paper',
        originCountry: 'GB',
        sharedOptions: [{ title: 'Format', values: ['A3', 'A4'] }],
        shippingProfileName: 'Flat mail',
        skuPrefix: 'PL-FORTH',
        status: ProductStatus.PRODUCT_STATUS_REJECTED,
        subtitle: 'Risograph print',
        tags: ['handmade', 'gift'],
        title: 'Forth Bridge Print',
        type: 'Stationery',
        weight: 90,
      },
    ],
    sharedOptions: [{ title: 'Format', values: ['A3', 'A4', 'A5', 'A6'] }],
    tags: ['gift', 'handmade', 'recycled'],
    types: ['Homeware', 'Stationery'],
  },
  fulfillmentSets: [
    {
      name: 'Edinburgh workshop',
      serviceZones: [
        {
          geoZones: EDINBURGH_GEO_ZONES,
          name: 'Edinburgh by bike',
          shippingOptions: [
            {
              centsByCurrency: { eur: 350n, gbp: 300n, usd: 380n },
              name: 'Same day by bike',
              shippingProfileName: 'Flat mail',
            },
            {
              centsByCurrency: { eur: 580n, gbp: 500n, usd: 640n },
              name: 'Same day by cargo bike',
              shippingProfileName: 'Fragile',
            },
          ],
        },
        {
          geoZones: buildCountryGeoZones(['GB', 'IE']),
          name: 'United Kingdom and Ireland',
          shippingOptions: [
            {
              centsByCurrency: { eur: 290n, gbp: 250n, usd: 320n },
              name: 'Letterbox, 2 to 4 days',
              shippingProfileName: 'Flat mail',
            },
            {
              centsByCurrency: { eur: 790n, gbp: 680n, usd: 860n },
              name: 'Fragile parcel, 2 to 4 days',
              shippingProfileName: 'Fragile',
            },
          ],
        },
      ],
      stockLocationName: 'Edinburgh workshop',
    },
  ],
  managerEmails: [
    'manager.miguel@seed.pimiento.test',
    'manager.moses@seed.pimiento.test',
  ],
  name: 'Paper Lantern [seed]',
  priceRegions: [
    {
      countryCodes: ['GB'],
      currencyCode: 'gbp',
      name: 'United Kingdom',
      pricesIncludeTax: true,
    },
    {
      countryCodes: ['IE'],
      currencyCode: 'eur',
      name: 'Ireland',
      pricesIncludeTax: true,
    },
  ],
  shippingProfileNames: ['Flat mail', 'Fragile'],
  stockLocations: [
    {
      address: {
        address1: '1 Leith Walk',
        city: 'Edinburgh',
        company: 'Paper Lantern',
        countryCode: 'GB',
        postalCode: 'EH6 5DT',
        provinceCode: 'EDH',
      },
      name: 'Edinburgh workshop',
    },
  ],
  taxSetup: SPAIN_TAX_SETUP,
};

import { ProductStatus } from '@pimiento/backend-product-grpc';

import { buildProvinceGeoZones } from '../../fulfillment/calculations/buildProvinceGeoZones.js';
import { SPAIN_TAX_SETUP } from '../../taxes/data/spainTaxSetup.js';
import { type SeedStore } from '../models/SeedStore.js';

export const CIRCUIT_ALLEY_STORE: SeedStore = {
  catalog: {
    categories: [
      {
        children: [
          { children: [], handle: 'headphones', name: 'Headphones' },
          { children: [], handle: 'speakers', name: 'Speakers' },
        ],
        handle: 'audio',
        name: 'Audio',
      },
      {
        children: [{ children: [], handle: 'keyboards', name: 'Keyboards' }],
        handle: 'desk',
        name: 'Desk',
      },
      { children: [], handle: 'power', name: 'Power' },
    ],
    products: [
      {
        categoryHandles: ['audio', 'headphones'],
        centsByCurrency: { eur: 22_900n, gbp: 19_900n, usd: 24_900n },
        description:
          'Closed-back wireless headphones with replaceable pads and a 40 hour battery.',
        exclusiveOptions: [],
        handle: 'relay-wireless-headphones',
        material: 'Aluminium',
        originCountry: 'TW',
        sharedOptions: [{ title: 'Finish', values: ['Graphite', 'Silver'] }],
        shippingProfileName: 'Lithium batteries',
        skuPrefix: 'CA-RELAY',
        status: ProductStatus.PRODUCT_STATUS_PUBLISHED,
        subtitle: 'Repairable noise cancelling',
        tags: ['wireless', 'repairable'],
        title: 'Relay Wireless Headphones',
        type: 'Electronics',
        weight: 265,
      },
      {
        categoryHandles: ['audio', 'speakers'],
        centsByCurrency: { eur: 12_900n, gbp: 11_200n, usd: 13_900n },
        description:
          'A palm-sized speaker that pairs with a second one for stereo.',
        exclusiveOptions: [],
        handle: 'pocket-amp-speaker',
        material: 'Recycled plastic',
        originCountry: 'TW',
        sharedOptions: [
          { title: 'Finish', values: ['Graphite', 'Silver', 'Signal Orange'] },
        ],
        shippingProfileName: 'Lithium batteries',
        skuPrefix: 'CA-POCKET',
        status: ProductStatus.PRODUCT_STATUS_PUBLISHED,
        subtitle: 'Small speaker, 18 hour battery',
        tags: ['wireless', 'new'],
        title: 'Pocket Amp Speaker',
        type: 'Electronics',
        weight: 310,
      },
      {
        categoryHandles: ['desk', 'keyboards'],
        centsByCurrency: { eur: 15_900n, gbp: 13_900n, usd: 16_900n },
        description:
          'A 75% mechanical keyboard with hot-swappable switches and a machined case.',
        exclusiveOptions: [
          { title: 'Switches', values: ['Linear', 'Tactile'] },
          { title: 'Layout', values: ['ANSI', 'ISO'] },
        ],
        handle: 'switchyard-keyboard',
        material: 'Aluminium',
        originCountry: 'CN',
        sharedOptions: [{ title: 'Finish', values: ['Graphite', 'Silver'] }],
        shippingProfileName: 'Small electronics',
        skuPrefix: 'CA-SWITCHYARD',
        status: ProductStatus.PRODUCT_STATUS_PUBLISHED,
        subtitle: 'Hot-swappable 75% keyboard',
        tags: ['repairable'],
        title: 'Switchyard Keyboard',
        type: 'Electronics',
        weight: 1_100,
      },
      {
        categoryHandles: ['power'],
        centsByCurrency: { eur: 3_900n, gbp: 3_400n, usd: 4_200n },
        description: 'A braided USB-C cable rated for 100 W.',
        exclusiveOptions: [{ title: 'Length', values: ['1 m', '2 m', '3 m'] }],
        handle: 'mainline-usb-c-cable',
        material: 'Braided nylon',
        originCountry: 'CN',
        sharedOptions: [],
        shippingProfileName: 'Small electronics',
        skuPrefix: 'CA-MAINLINE',
        status: ProductStatus.PRODUCT_STATUS_PROPOSED,
        subtitle: '100 W charging',
        tags: ['new'],
        title: 'Mainline USB-C Cable',
        type: 'Accessories',
        weight: 60,
      },
    ],
    sharedOptions: [
      { title: 'Finish', values: ['Graphite', 'Silver', 'Signal Orange'] },
    ],
    tags: ['new', 'repairable', 'wireless'],
    types: ['Accessories', 'Electronics'],
  },
  fulfillmentSets: [
    {
      name: 'Reno distribution center',
      serviceZones: [
        {
          geoZones: buildProvinceGeoZones('US', ['CA', 'NV', 'OR', 'WA']),
          name: 'West Coast',
          shippingOptions: [
            {
              centsByCurrency: { eur: 550n, gbp: 475n, usd: 599n },
              name: 'Ground, 1 to 2 days',
              shippingProfileName: 'Small electronics',
            },
            {
              centsByCurrency: { eur: 820n, gbp: 710n, usd: 899n },
              name: 'Ground with batteries, 2 to 3 days',
              shippingProfileName: 'Lithium batteries',
            },
          ],
        },
        {
          geoZones: buildProvinceGeoZones('US', ['CT', 'MA', 'NJ', 'NY', 'PA']),
          name: 'Northeast',
          shippingOptions: [
            {
              centsByCurrency: { eur: 820n, gbp: 710n, usd: 899n },
              name: 'Ground, 4 to 5 days',
              shippingProfileName: 'Small electronics',
            },
            {
              centsByCurrency: { eur: 1_190n, gbp: 1_030n, usd: 1_299n },
              name: 'Ground with batteries, 5 to 6 days',
              shippingProfileName: 'Lithium batteries',
            },
            {
              centsByCurrency: { eur: 2_290n, gbp: 1_980n, usd: 2_499n },
              name: 'Air, 2 days',
              shippingProfileName: 'Small electronics',
            },
          ],
        },
      ],
      stockLocationName: 'Reno distribution center',
    },
  ],
  managerEmails: ['manager.mina@seed.pimiento.test'],
  name: 'Circuit Alley [seed]',
  priceRegions: [
    {
      countryCodes: ['US'],
      currencyCode: 'usd',
      name: 'United States',
      pricesIncludeTax: false,
    },
  ],
  shippingProfileNames: ['Lithium batteries', 'Small electronics'],
  stockLocations: [
    {
      address: {
        address1: '4400 Longley Lane',
        city: 'Reno',
        company: 'Circuit Alley',
        countryCode: 'US',
        postalCode: '89502',
        provinceCode: 'NV',
      },
      name: 'Reno distribution center',
    },
  ],
  taxSetup: SPAIN_TAX_SETUP,
};

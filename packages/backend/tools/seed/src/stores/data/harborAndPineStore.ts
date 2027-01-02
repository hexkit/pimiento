import { ProductStatus } from '@pimiento/backend-product-grpc';

import { buildCountryGeoZones } from '../../fulfillment/calculations/buildCountryGeoZones.js';
import { buildProvinceGeoZones } from '../../fulfillment/calculations/buildProvinceGeoZones.js';
import { SPAIN_TAX_SETUP } from '../../taxes/data/spainTaxSetup.js';
import { type SeedStore } from '../models/SeedStore.js';

export const HARBOR_AND_PINE_STORE: SeedStore = {
  catalog: {
    categories: [
      {
        children: [
          { children: [], handle: 'jackets', name: 'Jackets' },
          { children: [], handle: 'knitwear', name: 'Knitwear' },
        ],
        handle: 'clothing',
        name: 'Clothing',
        taxClassName: 'Clothing',
      },
      {
        children: [
          {
            children: [],
            handle: 'backpacks',
            name: 'Backpacks',
            taxClassName: 'Bags',
          },
          { children: [], handle: 'camp-kitchen', name: 'Camp kitchen' },
        ],
        handle: 'gear',
        name: 'Gear',
      },
    ],
    products: [
      {
        categoryHandles: ['clothing', 'jackets'],
        centsByCurrency: { eur: 18_900n, gbp: 16_500n, usd: 19_900n },
        description:
          'A three-layer shell with taped seams and a hood that fits over a helmet.',
        exclusiveOptions: [],
        handle: 'ridge-rain-jacket',
        material: 'Recycled nylon',
        originCountry: 'PT',
        sharedOptions: [
          { title: 'Size', values: ['S', 'M', 'L', 'XL'] },
          { title: 'Color', values: ['Forest', 'Navy'] },
        ],
        shippingProfileName: 'Standard parcels',
        skuPrefix: 'HP-RIDGE',
        status: ProductStatus.PRODUCT_STATUS_PUBLISHED,
        subtitle: 'Waterproof shell for wet ridges',
        tags: ['waterproof', 'recycled'],
        title: 'Ridge Rain Jacket',
        type: 'Apparel',
        weight: 420,
      },
      {
        categoryHandles: ['clothing', 'knitwear'],
        centsByCurrency: { eur: 9_500n, gbp: 8_200n, usd: 9_900n },
        description:
          'A crew neck knitted from undyed merino, warm when damp and slow to smell.',
        exclusiveOptions: [],
        handle: 'fisher-merino-sweater',
        material: 'Merino wool',
        originCountry: 'ES',
        sharedOptions: [
          { title: 'Size', values: ['S', 'M', 'L'] },
          { title: 'Color', values: ['Navy', 'Oatmeal'] },
        ],
        shippingProfileName: 'Standard parcels',
        skuPrefix: 'HP-FISHER',
        status: ProductStatus.PRODUCT_STATUS_PUBLISHED,
        subtitle: 'Midweight crew neck',
        tags: ['merino'],
        title: 'Fisher Merino Sweater',
        type: 'Apparel',
        weight: 380,
      },
      {
        categoryHandles: ['gear', 'backpacks'],
        centsByCurrency: { eur: 14_500n, gbp: 12_500n, usd: 15_500n },
        description:
          'A roll-top pack with an adjustable back panel and room for a wet tent.',
        exclusiveOptions: [{ title: 'Volume', values: ['32 L', '45 L'] }],
        handle: 'switchback-pack',
        material: 'Recycled polyester',
        originCountry: 'PT',
        sharedOptions: [{ title: 'Color', values: ['Forest', 'Navy'] }],
        shippingProfileName: 'Bulky goods',
        skuPrefix: 'HP-SWITCH',
        status: ProductStatus.PRODUCT_STATUS_PUBLISHED,
        subtitle: 'Roll-top pack for long weekends',
        tags: ['recycled', 'bestseller'],
        title: 'Switchback Pack',
        type: 'Equipment',
        weight: 1_250,
      },
      {
        categoryHandles: ['gear', 'camp-kitchen'],
        centsByCurrency: { eur: 2_400n, gbp: 2_100n, usd: 2_600n },
        description: 'An enamelled steel mug that goes straight on the stove.',
        exclusiveOptions: [],
        handle: 'tide-enamel-mug',
        material: 'Enamelled steel',
        originCountry: 'ES',
        sharedOptions: [],
        shippingProfileName: 'Standard parcels',
        skuPrefix: 'HP-TIDE',
        status: ProductStatus.PRODUCT_STATUS_DRAFT,
        subtitle: '350 ml camp mug',
        tags: [],
        title: 'Tide Enamel Mug',
        type: 'Equipment',
        weight: 140,
      },
    ],
    sharedOptions: [
      { title: 'Color', values: ['Forest', 'Navy', 'Oatmeal'] },
      { title: 'Size', values: ['S', 'M', 'L', 'XL'] },
    ],
    tags: ['bestseller', 'merino', 'recycled', 'waterproof'],
    types: ['Apparel', 'Equipment'],
  },
  fulfillmentSets: [
    {
      name: 'Bilbao warehouse',
      serviceZones: [
        {
          geoZones: buildCountryGeoZones(['ES', 'PT']),
          name: 'Iberia',
          shippingOptions: [
            {
              centsByCurrency: { eur: 495n, gbp: 430n, usd: 550n },
              name: 'Standard, 2 to 3 days',
              shippingProfileName: 'Standard parcels',
            },
            {
              centsByCurrency: { eur: 995n, gbp: 860n, usd: 1_100n },
              name: 'Express, next day',
              shippingProfileName: 'Standard parcels',
            },
            {
              centsByCurrency: { eur: 1_490n, gbp: 1_290n, usd: 1_650n },
              name: 'Bulky, 3 to 5 days',
              shippingProfileName: 'Bulky goods',
            },
          ],
        },
        {
          geoZones: buildCountryGeoZones(['BE', 'DE', 'FR', 'IT', 'NL']),
          name: 'Western Europe',
          shippingOptions: [
            {
              centsByCurrency: { eur: 895n, gbp: 775n, usd: 990n },
              name: 'Standard, 4 to 6 days',
              shippingProfileName: 'Standard parcels',
            },
            {
              centsByCurrency: { eur: 2_490n, gbp: 2_150n, usd: 2_750n },
              name: 'Bulky, 5 to 8 days',
              shippingProfileName: 'Bulky goods',
            },
          ],
        },
      ],
      stockLocationName: 'Bilbao warehouse',
    },
    {
      name: 'Madrid store pickup',
      serviceZones: [
        {
          geoZones: buildProvinceGeoZones('ES', ['M']),
          name: 'Community of Madrid',
          shippingOptions: [
            {
              centsByCurrency: { eur: 0n, gbp: 0n, usd: 0n },
              name: 'Pick up in store',
              shippingProfileName: 'Standard parcels',
            },
          ],
        },
      ],
      stockLocationName: 'Madrid store',
    },
  ],
  managerEmails: [
    'manager.marta@seed.pimiento.test',
    'manager.miguel@seed.pimiento.test',
  ],
  name: 'Harbor & Pine [seed]',
  priceRegions: [
    {
      countryCodes: ['BE', 'DE', 'ES', 'FR', 'IT', 'NL', 'PT'],
      currencyCode: 'eur',
      name: 'Eurozone',
      pricesIncludeTax: true,
    },
    {
      countryCodes: ['GB'],
      currencyCode: 'gbp',
      name: 'United Kingdom',
      pricesIncludeTax: true,
    },
  ],
  shippingProfileNames: ['Bulky goods', 'Standard parcels'],
  stockLocations: [
    {
      address: {
        address1: 'Muelle de Uribitarte 1',
        city: 'Bilbao',
        company: 'Harbor and Pine',
        countryCode: 'ES',
        postalCode: '48001',
        provinceCode: 'BI',
      },
      name: 'Bilbao warehouse',
    },
    {
      address: {
        address1: 'Calle de Fuencarral 1',
        city: 'Madrid',
        company: 'Harbor and Pine',
        countryCode: 'ES',
        postalCode: '28004',
        provinceCode: 'M',
      },
      name: 'Madrid store',
    },
  ],
  taxSetup: SPAIN_TAX_SETUP,
};

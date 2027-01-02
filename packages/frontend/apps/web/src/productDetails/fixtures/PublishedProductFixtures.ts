import {
  type PublishedProduct,
  type PublishedProductOption,
  type PublishedProductVariant,
} from '@pimiento/backend-http';

import { StoreCountryFixtures } from '../../countries/fixtures/StoreCountryFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { type ProductDetails } from '../models/ProductDetails.ts';

const BACK_IMAGE_ID: string = '91000000-0000-4000-8000-000000000002';
const COLOR_OPTION_ID: string = '70000000-0000-4000-8000-000000000002';
const FRONT_IMAGE_ID: string = '91000000-0000-4000-8000-000000000001';
const SIZE_OPTION_ID: string = '70000000-0000-4000-8000-000000000001';

const BLUE_VALUE_ID: string = '71000000-0000-4000-8000-000000000012';
const LARGE_VALUE_ID: string = '71000000-0000-4000-8000-000000000002';
const MEDIUM_VALUE_ID: string = '71000000-0000-4000-8000-000000000001';
const RED_VALUE_ID: string = '71000000-0000-4000-8000-000000000011';

/** A shirt in red M, blue M and blue L. */
export class PublishedProductFixtures {
  public static get any(): PublishedProduct {
    const fixture: PublishedProduct = {
      description: 'A light shirt',
      handle: 'linen-shirt',
      id: '90000000-0000-4000-8000-000000000001',
      images: [
        { id: FRONT_IMAGE_ID, url: 'https://cdn.example.com/front.png' },
        { id: BACK_IMAGE_ID, url: 'https://cdn.example.com/back.png' },
      ],
      isShippable: true,
      options: [
        PublishedProductFixtures.sizeOption,
        PublishedProductFixtures.colorOption,
      ],
      store: StoreFixtures.any,
      subtitle: 'For the summer',
      thumbnail: 'https://cdn.example.com/thumbnail.png',
      title: 'Linen shirt',
    };

    return fixture;
  }

  public static get anyDetails(): ProductDetails {
    const fixture: ProductDetails = {
      product: PublishedProductFixtures.any,
      storeCountries: StoreCountryFixtures.anyList,
      variants: PublishedProductFixtures.anyVariants,
    };

    return fixture;
  }

  public static get anyVariants(): PublishedProductVariant[] {
    const fixture: PublishedProductVariant[] = [
      PublishedProductFixtures.redMediumVariant,
      PublishedProductFixtures.blueMediumVariant,
      PublishedProductFixtures.blueLargeVariant,
    ];

    return fixture;
  }

  public static get blueLargeVariant(): PublishedProductVariant {
    const fixture: PublishedProductVariant = {
      ...PublishedProductFixtures.redMediumVariant,
      id: 'a0000000-0000-4000-8000-000000000003',
      imageIds: [],
      optionValueIds: [LARGE_VALUE_ID, BLUE_VALUE_ID],
      prices: [{ currencyCode: 'eur', decimals: 2, value: 1500 }],
      title: 'Linen shirt L Blue',
    };

    return fixture;
  }

  public static get blueMediumVariant(): PublishedProductVariant {
    const fixture: PublishedProductVariant = {
      ...PublishedProductFixtures.redMediumVariant,
      id: 'a0000000-0000-4000-8000-000000000002',
      imageIds: [BACK_IMAGE_ID],
      optionValueIds: [MEDIUM_VALUE_ID, BLUE_VALUE_ID],
      title: 'Linen shirt M Blue',
    };

    return fixture;
  }

  public static get colorOption(): PublishedProductOption {
    const fixture: PublishedProductOption = {
      id: COLOR_OPTION_ID,
      title: 'Color',
      values: [
        { id: RED_VALUE_ID, value: 'Red' },
        { id: BLUE_VALUE_ID, value: 'Blue' },
      ],
    };

    return fixture;
  }

  public static get redMediumVariant(): PublishedProductVariant {
    const fixture: PublishedProductVariant = {
      id: 'a0000000-0000-4000-8000-000000000001',
      imageIds: [FRONT_IMAGE_ID],
      optionValueIds: [MEDIUM_VALUE_ID, RED_VALUE_ID],
      prices: [
        { currencyCode: 'eur', decimals: 2, value: 1999 },
        { currencyCode: 'usd', decimals: 2, value: 2150 },
      ],
      productId: PublishedProductFixtures.any.id,
      thumbnail: null,
      title: 'Linen shirt M Red',
    };

    return fixture;
  }

  public static get sizeOption(): PublishedProductOption {
    const fixture: PublishedProductOption = {
      id: SIZE_OPTION_ID,
      title: 'Size',
      values: [
        { id: MEDIUM_VALUE_ID, value: 'M' },
        { id: LARGE_VALUE_ID, value: 'L' },
      ],
    };

    return fixture;
  }

  public static get withRequiredFieldsOnly(): PublishedProduct {
    const fixture: PublishedProduct = {
      ...PublishedProductFixtures.any,
      description: null,
      images: [],
      isShippable: false,
      options: [],
      subtitle: null,
      thumbnail: null,
    };

    return fixture;
  }
}

import {
  type Cart,
  type CartAddress,
  type CartItem,
  type CartShippingMethod,
  type CartShippingOption,
  type CartTax,
} from '@pimiento/backend-http';

import { CartFixtures } from '../../carts/fixtures/CartFixtures.ts';
import { type CheckoutIssue } from '../models/CheckoutIssue.ts';
import { type DeliveryGroup } from '../models/DeliveryGroup.ts';

const CHAIR_SHIPPING_PROFILE_ID: string =
  'b2000000-0000-4000-8000-000000000002';

/** Carts for Portugal on their way to an order. */
export class CheckoutFixtures {
  /** A fixed amount that the prices do not include. */
  public static get addedFee(): CartTax {
    const fixture: CartTax = {
      amount: { currencyCode: 'eur', decimals: 2, value: 50 },
      effect: 'charge',
      isIncluded: false,
      name: 'Delivery fee',
      rate: null,
      taxableAmount: { currencyCode: 'eur', decimals: 2, value: 4497 },
      taxId: 'b7000000-0000-4000-8000-000000000002',
    };

    return fixture;
  }

  public static get bilbaoAddress(): CartAddress {
    const fixture: CartAddress = {
      address1: 'Gran Vía 1',
      address2: '3 B',
      city: 'Bilbao',
      company: 'Analytical Engines',
      countryCode: 'ES',
      firstName: 'Ada',
      lastName: 'Lovelace',
      phone: '+34 600 000 000',
      postalCode: '48001',
      provinceCode: 'BI',
    };

    return fixture;
  }

  public static get cartWithAddress(): Cart {
    const fixture: Cart = { ...CartFixtures.withShippingAddress, issues: [] };

    return fixture;
  }

  public static get cartWithDelivery(): Cart {
    const fixture: Cart = {
      ...CheckoutFixtures.cartWithAddress,
      items: [CheckoutFixtures.sentShirts],
      shippingMethods: [CheckoutFixtures.standardShippingMethod],
      shippingSubtotal: { currencyCode: 'eur', decimals: 2, value: 499 },
      taxes: [CheckoutFixtures.includedTax],
      total: { currencyCode: 'eur', decimals: 2, value: 4497 },
    };

    return fixture;
  }

  public static get cartWithIncompleteAddress(): Cart {
    const fixture: Cart = {
      ...CheckoutFixtures.cartWithDelivery,
      issues: ['address-incomplete'],
      taxes: null,
      total: null,
    };

    return fixture;
  }

  /** The chair is a second group, without a shipping method. */
  public static get cartWithOneOfTwoDeliveries(): Cart {
    const fixture: Cart = {
      ...CheckoutFixtures.cartWithDelivery,
      items: [CheckoutFixtures.sentShirts, CheckoutFixtures.chair],
      taxes: null,
      total: null,
    };

    return fixture;
  }

  public static get cartWithUncoveredDelivery(): Cart {
    const fixture: Cart = {
      ...CheckoutFixtures.cartWithDelivery,
      shippingMethods: [
        {
          ...CheckoutFixtures.standardShippingMethod,
          issues: ['shipping-address-not-covered'],
        },
      ],
      taxes: null,
      total: null,
    };

    return fixture;
  }

  public static get cartWithUnknownTaxes(): Cart {
    const fixture: Cart = {
      ...CheckoutFixtures.cartWithDelivery,
      issues: ['taxes-unknown'],
      taxes: null,
      total: null,
    };

    return fixture;
  }

  public static get cartWithUnusedDelivery(): Cart {
    const fixture: Cart = {
      ...CheckoutFixtures.cartWithDelivery,
      shippingMethods: [
        CheckoutFixtures.standardShippingMethod,
        CheckoutFixtures.unusedShippingMethod,
      ],
      taxes: null,
      total: null,
    };

    return fixture;
  }

  public static get chair(): CartItem {
    const fixture: CartItem = {
      ...CartFixtures.anyItem,
      id: 'b1000000-0000-4000-8000-000000000002',
      productTitle: 'Oak chair',
      quantity: 1,
      shippingProfileId: CHAIR_SHIPPING_PROFILE_ID,
      variantTitle: 'Oak chair',
    };

    return fixture;
  }

  public static get chairShippingOption(): CartShippingOption {
    const fixture: CartShippingOption = {
      amount: { currencyCode: 'eur', decimals: 2, value: 2900 },
      id: 'b6000000-0000-4000-8000-000000000003',
      name: 'Van',
      shippingProfileId: CHAIR_SHIPPING_PROFILE_ID,
    };

    return fixture;
  }

  public static get expressShippingOption(): CartShippingOption {
    const fixture: CartShippingOption = {
      ...CheckoutFixtures.standardShippingOption,
      amount: { currencyCode: 'eur', decimals: 2, value: 999 },
      id: 'b6000000-0000-4000-8000-000000000002',
      name: 'Express',
    };

    return fixture;
  }

  /** The shirts, without a shipping method. */
  public static get group(): DeliveryGroup {
    const fixture: DeliveryGroup = {
      items: [CartFixtures.anyItem],
      options: [
        CheckoutFixtures.expressShippingOption,
        CheckoutFixtures.standardShippingOption,
      ],
      shippingProfileId:
        CheckoutFixtures.standardShippingOption.shippingProfileId,
      storedOptionId: undefined,
    };

    return fixture;
  }

  /** The chair, which has one option. */
  public static get groupWithOneOption(): DeliveryGroup {
    const fixture: DeliveryGroup = {
      items: [CheckoutFixtures.chair],
      options: [CheckoutFixtures.chairShippingOption],
      shippingProfileId: CHAIR_SHIPPING_PROFILE_ID,
      storedOptionId: undefined,
    };

    return fixture;
  }

  public static get includedTax(): CartTax {
    const fixture: CartTax = {
      amount: { currencyCode: 'eur', decimals: 2, value: 841 },
      effect: 'charge',
      isIncluded: true,
      name: 'IVA',
      rate: { decimals: 2, value: 23 },
      taxableAmount: { currencyCode: 'eur', decimals: 2, value: 3656 },
      taxId: 'b7000000-0000-4000-8000-000000000001',
    };

    return fixture;
  }

  public static get incompleteAddressIssue(): CheckoutIssue {
    const fixture: CheckoutIssue = {
      message:
        'The taxes there depend on the full postal code. Complete the address.',
      place: 'address',
      subject: undefined,
    };

    return fixture;
  }

  public static get parisAddress(): CartAddress {
    const fixture: CartAddress = {
      ...CheckoutFixtures.bilbaoAddress,
      address1: 'Rue de Rivoli 1',
      address2: null,
      city: 'Paris',
      countryCode: 'FR',
      postalCode: '75001',
      provinceCode: '75C',
    };

    return fixture;
  }

  public static get sentShirts(): CartItem {
    const fixture: CartItem = { ...CartFixtures.anyItem, issues: [] };

    return fixture;
  }

  public static get standardShippingMethod(): CartShippingMethod {
    const fixture: CartShippingMethod = {
      amount: CheckoutFixtures.standardShippingOption.amount,
      id: 'b5000000-0000-4000-8000-000000000001',
      issues: [],
      name: CheckoutFixtures.standardShippingOption.name,
      shippingOptionId: CheckoutFixtures.standardShippingOption.id,
      shippingProfileId:
        CheckoutFixtures.standardShippingOption.shippingProfileId,
    };

    return fixture;
  }

  public static get standardShippingOption(): CartShippingOption {
    const fixture: CartShippingOption = {
      amount: { currencyCode: 'eur', decimals: 2, value: 499 },
      id: 'b6000000-0000-4000-8000-000000000001',
      name: 'Standard',
      shippingProfileId: 'b2000000-0000-4000-8000-000000000001',
    };

    return fixture;
  }

  /** The cart has no chair any more. */
  public static get unusedShippingMethod(): CartShippingMethod {
    const fixture: CartShippingMethod = {
      amount: CheckoutFixtures.chairShippingOption.amount,
      id: 'b5000000-0000-4000-8000-000000000002',
      issues: ['shipping-profile-not-used'],
      name: CheckoutFixtures.chairShippingOption.name,
      shippingOptionId: CheckoutFixtures.chairShippingOption.id,
      shippingProfileId: CHAIR_SHIPPING_PROFILE_ID,
    };

    return fixture;
  }

  public static get withheldTax(): CartTax {
    const fixture: CartTax = {
      amount: { currencyCode: 'eur', decimals: 2, value: 67 },
      effect: 'withhold',
      isIncluded: false,
      name: 'Retention',
      rate: { decimals: 3, value: 15 },
      taxableAmount: { currencyCode: 'eur', decimals: 2, value: 4497 },
      taxId: 'b7000000-0000-4000-8000-000000000003',
    };

    return fixture;
  }
}

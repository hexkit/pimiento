import { type TaxableOrder } from '../../domain/models/TaxableOrder.js';
import { type TaxableShippingMethod } from '../../domain/models/TaxableShippingMethod.js';

export class TaxableOrderFixtures {
  public static get any(): TaxableOrder {
    return {
      buyerAddress: {
        city: 'Madrid',
        countryCode: 'ES',
        postalCode: '28013',
        provinceCode: 'M',
      },
      currency: { code: 'eur', decimalDigits: 2 },
      destination: {
        city: 'Santa Cruz de Tenerife',
        countryCode: 'ES',
        postalCode: null,
        provinceCode: 'TF',
      },
      items: [
        {
          amount: { decimals: 2, value: 2100n },
          id: 'item',
          quantity: 2,
          shippingMethodId: 'shippingMethod',
          taxClassId: 'taxClass',
        },
      ],
      pricesIncludeTax: true,
      shippingMethods: [
        {
          amount: { decimals: 2, value: 495n },
          id: 'shippingMethod',
          origin: {
            city: null,
            countryCode: 'ES',
            postalCode: '28901',
            provinceCode: 'M',
          },
        },
      ],
      storeId: 'store',
      taxedOn: '2027-01-02',
    };
  }

  public static get withTwoShippingMethods(): TaxableOrder {
    return {
      ...TaxableOrderFixtures.any,
      items: [
        ...TaxableOrderFixtures.any.items,
        {
          amount: { decimals: 2, value: 900n },
          id: 'otherItem',
          quantity: 1,
          shippingMethodId: 'otherShippingMethod',
          taxClassId: null,
        },
      ],
      pricesIncludeTax: false,
      shippingMethods: [
        ...TaxableOrderFixtures.any.shippingMethods,
        {
          amount: { decimals: 2, value: 1200n },
          id: 'otherShippingMethod',
          origin: {
            city: 'Berlin',
            countryCode: 'DE',
            postalCode: null,
            provinceCode: null,
          },
        },
      ],
    };
  }

  /** The stock location has the address that a migration gave it. */
  public static get withUnknownOrigin(): TaxableOrder {
    return {
      ...TaxableOrderFixtures.any,
      shippingMethods: TaxableOrderFixtures.any.shippingMethods.map(
        (shippingMethod: TaxableShippingMethod): TaxableShippingMethod => ({
          ...shippingMethod,
          origin: {
            city: null,
            countryCode: 'ZZ',
            postalCode: null,
            provinceCode: null,
          },
        }),
      ),
    };
  }
}

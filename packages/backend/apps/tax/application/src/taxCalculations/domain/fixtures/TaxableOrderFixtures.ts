import { TaxBuyerKind } from '../../../taxConditions/domain/models/TaxBuyerKind.js';
import { TaxSupplyKind } from '../../../taxConditions/domain/models/TaxSupplyKind.js';
import { type TaxAddress } from '../../../taxZones/domain/models/TaxAddress.js';
import { type TaxableItem } from '../models/TaxableItem.js';
import { type TaxableOrder } from '../models/TaxableOrder.js';
import { type TaxableShippingCharge } from '../models/TaxableShippingCharge.js';
import { type TaxAttributes } from '../models/TaxAttributes.js';
import { TaxAttributeValueType } from '../models/TaxAttributeValueType.js';
import { buildDecimal } from './buildDecimal.js';

export class TaxableOrderFixtures {
  public static get any(): TaxableOrder {
    return {
      buyer: {
        address: TaxableOrderFixtures.madrid,
        attributes: new Map(),
        kind: TaxBuyerKind.consumer,
      },
      currencyCode: 'eur',
      currencyDecimals: 2,
      deliveries: [
        {
          charges: [],
          destination: TaxableOrderFixtures.madrid,
          id: 'delivery',
          origin: TaxableOrderFixtures.madrid,
        },
      ],
      items: [TaxableOrderFixtures.anyItem],
      requirementAnswers: [],
      sellerAddress: TaxableOrderFixtures.madrid,
      taxableOn: '2026-12-26',
    };
  }

  public static get anyItem(): TaxableItem {
    return {
      amount: { decimals: 2, value: 100_00n },
      amountIncludesTax: false,
      attributes: new Map(),
      id: 'item',
      quantity: { decimals: 0, value: 1n },
      supply: { deliveryId: 'delivery', type: TaxSupplyKind.delivery },
      taxClassId: null,
    };
  }

  public static get anyShippingCharge(): TaxableShippingCharge {
    return {
      amount: { decimals: 2, value: 50_00n },
      amountIncludesTax: false,
      attributes: new Map(),
      id: 'courier',
      taxClassId: null,
    };
  }

  public static get madrid(): TaxAddress {
    return {
      city: 'Madrid',
      countryCode: 'ES',
      postalCode: '28013',
      provinceCode: 'M',
    };
  }

  public static buildCharge(
    id: string,
    amount: string,
    properties: Partial<TaxableShippingCharge> = {},
  ): TaxableShippingCharge {
    return {
      ...TaxableOrderFixtures.anyShippingCharge,
      amount: buildDecimal(amount),
      id,
      taxClassId: 'shipping',
      ...properties,
    };
  }

  public static buildItem(
    id: string,
    amount: string,
    properties: Partial<TaxableItem> = {},
  ): TaxableItem {
    return {
      ...TaxableOrderFixtures.anyItem,
      amount: buildDecimal(amount),
      id,
      ...properties,
    };
  }

  public static buildNumberAttribute(
    key: string,
    number: string,
  ): TaxAttributes {
    return new Map([
      [
        key,
        { type: TaxAttributeValueType.number, value: buildDecimal(number) },
      ],
    ]);
  }

  public static buildOrder(
    items: readonly TaxableItem[],
    properties: Partial<TaxableOrder> = {},
  ): TaxableOrder {
    return { ...TaxableOrderFixtures.any, items, ...properties };
  }
}

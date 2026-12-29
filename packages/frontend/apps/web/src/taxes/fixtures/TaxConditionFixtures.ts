import {
  type TaxAttributeTest,
  type TaxCondition,
} from '@pimiento/backend-http';

import { TaxZoneFixtures } from './TaxZoneFixtures.ts';

export class TaxConditionFixtures {
  public static get buyerKind(): TaxCondition {
    const fixture: TaxCondition = { buyerKind: 'business', type: 'buyer-kind' };

    return fixture;
  }

  public static get every(): [string, TaxCondition][] {
    const fixture: [string, TaxCondition][] = [
      ['a buyer kind', TaxConditionFixtures.buyerKind],
      ['a place', TaxConditionFixtures.place],
      ['a place that is not', TaxConditionFixtures.placeNegated],
      ['the same place', TaxConditionFixtures.samePlace],
      ['a different place', TaxConditionFixtures.samePlaceNegated],
      ['supply kinds', TaxConditionFixtures.supplyKind],
      ['an order amount', TaxConditionFixtures.orderAmount],
      ['a known detail', TaxConditionFixtures.attributePresence],
      ['a detail with a flag', TaxConditionFixtures.attributeFlag],
      ['a detail with a number', TaxConditionFixtures.attributeNumber],
      ['a detail with texts', TaxConditionFixtures.attributeText],
    ];

    return fixture;
  }

  public static get attributeFlag(): TaxCondition {
    return TaxConditionFixtures.#withTest({ flag: false, type: 'flag' });
  }

  public static get attributeNumber(): TaxCondition {
    return TaxConditionFixtures.#withTest({
      range: {
        from: { decimals: 1, value: 50 },
        to: { decimals: 0, value: 8 },
      },
      type: 'number',
    });
  }

  public static get attributePresence(): TaxCondition {
    return TaxConditionFixtures.#withTest({
      isPresent: false,
      type: 'presence',
    });
  }

  public static get attributeText(): TaxCondition {
    return TaxConditionFixtures.#withTest({
      isNegated: true,
      type: 'text',
      values: ['farmer', ' small business '],
    });
  }

  public static get orderAmount(): TaxCondition {
    const fixture: TaxCondition = {
      currencyCode: 'eur',
      range: { from: null, to: { decimals: 2, value: 15000 } },
      type: 'order-amount',
    };

    return fixture;
  }

  public static get place(): TaxCondition {
    const fixture: TaxCondition = {
      isNegated: false,
      place: 'origin',
      taxZoneIds: [TaxZoneFixtures.any.id],
      type: 'place',
    };

    return fixture;
  }

  public static get placeNegated(): TaxCondition {
    const fixture: TaxCondition = {
      isNegated: true,
      place: 'buyer',
      taxZoneIds: [TaxZoneFixtures.any.id],
      type: 'place',
    };

    return fixture;
  }

  public static get samePlace(): TaxCondition {
    const fixture: TaxCondition = {
      firstPlace: 'seller',
      isNegated: false,
      level: 'province',
      secondPlace: 'destination',
      type: 'same-place',
    };

    return fixture;
  }

  public static get samePlaceNegated(): TaxCondition {
    const fixture: TaxCondition = {
      firstPlace: 'origin',
      isNegated: true,
      level: 'country',
      secondPlace: 'buyer',
      type: 'same-place',
    };

    return fixture;
  }

  public static get supplyKind(): TaxCondition {
    const fixture: TaxCondition = {
      supplyKinds: ['delivery', 'remote'],
      type: 'supply-kind',
    };

    return fixture;
  }

  static #withTest(test: TaxAttributeTest): TaxCondition {
    const fixture: TaxCondition = {
      key: 'tax_detail',
      subject: 'buyer',
      test,
      type: 'attribute',
    };

    return fixture;
  }
}

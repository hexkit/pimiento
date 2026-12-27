import { type TaxAttributeCondition } from '../models/TaxAttributeCondition.js';
import { TaxAttributeSubject } from '../models/TaxAttributeSubject.js';
import { TaxAttributeTestType } from '../models/TaxAttributeTestType.js';
import { TaxBuyerKind } from '../models/TaxBuyerKind.js';
import { type TaxBuyerKindCondition } from '../models/TaxBuyerKindCondition.js';
import { TaxConditionType } from '../models/TaxConditionType.js';
import { type TaxOrderAmountCondition } from '../models/TaxOrderAmountCondition.js';
import { TaxPlace } from '../models/TaxPlace.js';
import { type TaxPlaceCondition } from '../models/TaxPlaceCondition.js';
import { TaxPlaceLevel } from '../models/TaxPlaceLevel.js';
import { type TaxSamePlaceCondition } from '../models/TaxSamePlaceCondition.js';
import { TaxSupplyKind } from '../models/TaxSupplyKind.js';
import { type TaxSupplyKindCondition } from '../models/TaxSupplyKindCondition.js';

export class TaxConditionFixtures {
  public static get withTypeAttribute(): TaxAttributeCondition {
    return {
      key: 'purchase_cost',
      subject: TaxAttributeSubject.line,
      test: { isPresent: true, type: TaxAttributeTestType.presence },
      type: TaxConditionType.attribute,
    };
  }

  public static get withTypeBuyerKind(): TaxBuyerKindCondition {
    return {
      buyerKind: TaxBuyerKind.business,
      type: TaxConditionType.buyerKind,
    };
  }

  public static get withTypeOrderAmount(): TaxOrderAmountCondition {
    return {
      currencyCode: 'eur',
      range: { from: null, to: { decimals: 0, value: 150n } },
      type: TaxConditionType.orderAmount,
    };
  }

  public static get withTypePlace(): TaxPlaceCondition {
    return {
      isNegated: false,
      place: TaxPlace.destination,
      taxZoneIds: ['a1000000-0000-4000-8000-000000000001'],
      type: TaxConditionType.place,
    };
  }

  public static get withTypeSamePlace(): TaxSamePlaceCondition {
    return {
      firstPlace: TaxPlace.origin,
      isNegated: false,
      level: TaxPlaceLevel.province,
      secondPlace: TaxPlace.destination,
      type: TaxConditionType.samePlace,
    };
  }

  public static get withTypeSupplyKind(): TaxSupplyKindCondition {
    return {
      supplyKinds: [TaxSupplyKind.delivery],
      type: TaxConditionType.supplyKind,
    };
  }
}

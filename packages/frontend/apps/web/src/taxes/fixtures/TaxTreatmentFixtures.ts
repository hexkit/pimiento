import { type TaxTreatment } from '@pimiento/backend-http';

export class TaxTreatmentFixtures {
  public static get brackets(): TaxTreatment {
    const fixture: TaxTreatment = {
      formula: {
        baseMultiplier: null,
        deductionAttributeKey: null,
        rate: {
          brackets: [
            {
              from: { decimals: 0, value: 0 },
              rate: { decimals: 2, value: 0 },
            },
            {
              from: { decimals: 2, value: 11000 },
              rate: { decimals: 2, value: 4 },
            },
          ],
          currencyCode: 'eur',
          mode: 'slice',
          type: 'brackets',
        },
        rateIncludesItself: false,
        type: 'percentage',
      },
      type: 'taxed',
    };

    return fixture;
  }

  public static get everyOfLine(): [string, TaxTreatment][] {
    const fixture: [string, TaxTreatment][] = [
      ['a percentage', TaxTreatmentFixtures.percentage],
      [
        'a percentage of part of the price',
        TaxTreatmentFixtures.percentageOfPart,
      ],
      ['brackets', TaxTreatmentFixtures.brackets],
      ['an amount for each unit', TaxTreatmentFixtures.unit],
      [
        'an amount for each unit of a detail',
        TaxTreatmentFixtures.unitWithAttribute,
      ],
      ['no tax', TaxTreatmentFixtures.untaxed],
      ['no tax without a reason', TaxTreatmentFixtures.untaxedWithoutReason],
      ['the same as the items', TaxTreatmentFixtures.followItems],
    ];

    return fixture;
  }

  public static get followItems(): TaxTreatment {
    const fixture: TaxTreatment = { type: 'follow-items' };

    return fixture;
  }

  public static get orderFee(): TaxTreatment {
    const fixture: TaxTreatment = {
      formula: {
        amount: { decimals: 2, value: 31 },
        currencyCode: 'eur',
        type: 'order-fee',
      },
      type: 'taxed',
    };

    return fixture;
  }

  public static get percentage(): TaxTreatment {
    const fixture: TaxTreatment = {
      formula: {
        baseMultiplier: null,
        deductionAttributeKey: null,
        rate: { rate: { decimals: 3, value: 52 }, type: 'flat' },
        rateIncludesItself: false,
        type: 'percentage',
      },
      type: 'taxed',
    };

    return fixture;
  }

  public static get percentageOfPart(): TaxTreatment {
    const fixture: TaxTreatment = {
      formula: {
        baseMultiplier: { decimals: 2, value: 50 },
        deductionAttributeKey: 'purchase_cost',
        rate: { rate: { decimals: 2, value: 21 }, type: 'flat' },
        rateIncludesItself: true,
        type: 'percentage',
      },
      type: 'taxed',
    };

    return fixture;
  }

  public static get unit(): TaxTreatment {
    const fixture: TaxTreatment = {
      formula: {
        amount: { decimals: 2, value: 5 },
        currencyCode: 'eur',
        type: 'unit',
        unitsAttributeKey: null,
      },
      type: 'taxed',
    };

    return fixture;
  }

  public static get unitWithAttribute(): TaxTreatment {
    const fixture: TaxTreatment = {
      formula: {
        amount: { decimals: 2, value: 5 },
        currencyCode: 'eur',
        type: 'unit',
        unitsAttributeKey: 'alcohol_litres',
      },
      type: 'taxed',
    };

    return fixture;
  }

  public static get untaxed(): TaxTreatment {
    const fixture: TaxTreatment = {
      category: 'intra-community',
      reason: 'Intra-community supply',
      reasonCode: 'VATEX-EU-IC',
      type: 'untaxed',
    };

    return fixture;
  }

  public static get untaxedWithoutReason(): TaxTreatment {
    const fixture: TaxTreatment = {
      category: 'exempt',
      reason: null,
      reasonCode: null,
      type: 'untaxed',
    };

    return fixture;
  }
}

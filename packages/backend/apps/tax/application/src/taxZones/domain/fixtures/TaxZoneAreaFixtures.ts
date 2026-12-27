import { type TaxZoneArea } from '../models/TaxZoneArea.js';
import { TaxZoneAreaEffect } from '../models/TaxZoneAreaEffect.js';

export class TaxZoneAreaFixtures {
  public static get any(): TaxZoneArea {
    return {
      city: null,
      countryCode: 'ES',
      effect: TaxZoneAreaEffect.include,
      postalCode: null,
      provinceCode: null,
    };
  }

  public static get withEffectExcludeAndProvinceCode(): TaxZoneArea {
    return {
      ...TaxZoneAreaFixtures.any,
      effect: TaxZoneAreaEffect.exclude,
      provinceCode: 'TF',
    };
  }
}

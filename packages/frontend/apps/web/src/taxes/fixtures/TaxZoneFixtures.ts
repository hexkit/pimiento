import { type TaxZone, type TaxZoneArea } from '@pimiento/backend-http';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { type TaxItemPage } from '../models/TaxItemPage.ts';

export class TaxZoneFixtures {
  public static get any(): TaxZone {
    const fixture: TaxZone = {
      areas: [TaxZoneFixtures.anyArea, TaxZoneFixtures.anyExcludedArea],
      id: '3c1b8a52-6f0d-4a7e-9b21-0d5e6f7a8b01',
      name: 'Spain without Las Palmas',
      storeId: StoreFixtures.any.id,
    };

    return fixture;
  }

  public static get anyArea(): TaxZoneArea {
    const fixture: TaxZoneArea = {
      city: null,
      countryCode: 'ES',
      effect: 'include',
      postalCode: null,
      provinceCode: null,
    };

    return fixture;
  }

  public static get anyExcludedArea(): TaxZoneArea {
    const fixture: TaxZoneArea = {
      ...TaxZoneFixtures.anyArea,
      effect: 'exclude',
      provinceCode: 'GC',
    };

    return fixture;
  }

  public static get anyPage(): TaxItemPage<TaxZone> {
    const fixture: TaxItemPage<TaxZone> = {
      items: [TaxZoneFixtures.any],
      page: 1,
      pageSize: 20,
    };

    return fixture;
  }

  public static get withPostalCodeExact(): TaxZoneArea {
    const fixture: TaxZoneArea = {
      ...TaxZoneFixtures.anyArea,
      city: 'Las Palmas',
      postalCode: { type: 'exact', value: '35001' },
      provinceCode: 'GC',
    };

    return fixture;
  }

  public static get withPostalCodePrefix(): TaxZoneArea {
    const fixture: TaxZoneArea = {
      ...TaxZoneFixtures.anyArea,
      postalCode: { type: 'prefix', value: '35' },
    };

    return fixture;
  }

  public static get withPostalCodeRange(): TaxZoneArea {
    const fixture: TaxZoneArea = {
      ...TaxZoneFixtures.anyArea,
      postalCode: { from: '38000', to: '38999', type: 'range' },
    };

    return fixture;
  }
}

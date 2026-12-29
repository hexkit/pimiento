import { type Tax } from '@pimiento/backend-http';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { type TaxItemPage } from '../models/TaxItemPage.ts';
import { TaxZoneFixtures } from './TaxZoneFixtures.ts';

export class TaxFixtures {
  public static get any(): Tax {
    const fixture: Tax = {
      effect: 'charge',
      id: '5e3d0c74-8b2f-4c90-9d43-2f7a8b9c0d03',
      isNeverIncluded: false,
      name: 'Spanish VAT',
      place: 'destination',
      relations: [],
      rounding: { level: 'line', mode: 'half-up' },
      scope: 'line',
      storeId: StoreFixtures.any.id,
      taxZoneId: TaxZoneFixtures.any.id,
    };

    return fixture;
  }

  public static get anyOther(): Tax {
    const fixture: Tax = {
      ...TaxFixtures.any,
      id: '6f4e1d85-9c30-4da1-8e54-3a8b9c0d1e04',
      name: 'Alcohol excise',
    };

    return fixture;
  }

  public static get anyPage(): TaxItemPage<Tax> {
    const fixture: TaxItemPage<Tax> = {
      items: [TaxFixtures.any],
      page: 1,
      pageSize: 20,
    };

    return fixture;
  }

  public static get withRelations(): Tax {
    const fixture: Tax = {
      ...TaxFixtures.any,
      relations: [
        {
          conditions: [{ buyerKind: 'business', type: 'buyer-kind' }],
          kind: 'base-includes',
          relatedTaxId: TaxFixtures.anyOther.id,
        },
      ],
    };

    return fixture;
  }

  public static get withScopeOrder(): Tax {
    const fixture: Tax = {
      ...TaxFixtures.any,
      id: '705f2e96-ad41-4eb2-9f65-4b9c0d1e2f05',
      name: 'Retail delivery fee',
      scope: 'order',
    };

    return fixture;
  }
}

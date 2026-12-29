import { type TaxRequirement } from '@pimiento/backend-http';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { type TaxItemPage } from '../models/TaxItemPage.ts';

export class TaxRequirementFixtures {
  public static get any(): TaxRequirement {
    const fixture: TaxRequirement = {
      id: '4d2c9b63-7a1e-4b8f-8c32-1e6f7a8b9c02',
      name: 'Valid VAT number',
      scope: 'order',
      steps: [
        {
          actor: 'buyer',
          instructions: 'Use the number of your company.',
          name: 'Send the VAT number',
        },
        { actor: 'store', instructions: null, name: 'Check the VAT number' },
      ],
      storeId: StoreFixtures.any.id,
    };

    return fixture;
  }

  public static get anyPage(): TaxItemPage<TaxRequirement> {
    const fixture: TaxItemPage<TaxRequirement> = {
      items: [TaxRequirementFixtures.any],
      page: 1,
      pageSize: 20,
    };

    return fixture;
  }
}

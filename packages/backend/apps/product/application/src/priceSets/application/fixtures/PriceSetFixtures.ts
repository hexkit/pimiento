import { type PriceSetToCreate } from '../models/PriceSetToCreate.js';
import { type PriceToCreate } from '../models/PriceToCreate.js';

export class PriceSetFixtures {
  public static get anyId(): string {
    return '70000000-0000-4000-8000-000000000001';
  }

  public static get anyPrice(): PriceToCreate {
    const fixture: PriceToCreate = {
      currencyCode: 'usd',
      decimals: 2,
      value: 1050n,
    };

    return fixture;
  }

  public static get anyToCreate(): PriceSetToCreate {
    const fixture: PriceSetToCreate = {
      prices: [PriceSetFixtures.anyPrice],
    };

    return fixture;
  }
}

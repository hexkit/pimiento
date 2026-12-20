import { StoreFixtures } from '../../../stores/application/fixtures/StoreFixtures.js';
import { type StoreManager } from '../../domain/models/StoreManager.js';

export class StoreManagerFixtures {
  public static get any(): StoreManager {
    const fixture: StoreManager = {
      storeId: StoreFixtures.any.id,
      userId: StoreManagerFixtures.anyUserId,
    };

    return fixture;
  }

  public static get anyUserId(): string {
    return '6a920dea-cce7-4360-ab93-1dfe2b7477a2';
  }

  public static get withUserOther(): StoreManager {
    const fixture: StoreManager = {
      ...StoreManagerFixtures.any,
      userId: 'd7c3a1f4-58e2-4b6a-9c0d-1e2f3a4b5c6d',
    };

    return fixture;
  }

  public static get withIdsUppercase(): StoreManager {
    const fixture: StoreManager = {
      storeId: StoreManagerFixtures.any.storeId.toUpperCase(),
      userId: StoreManagerFixtures.any.userId.toUpperCase(),
    };

    return fixture;
  }

  public static get withStoreIdMalformed(): StoreManager {
    const fixture: StoreManager = {
      ...StoreManagerFixtures.any,
      storeId: 'not-a-uuid',
    };

    return fixture;
  }

  public static get withUserIdMalformed(): StoreManager {
    const fixture: StoreManager = {
      ...StoreManagerFixtures.any,
      userId: 'not-a-uuid',
    };

    return fixture;
  }
}

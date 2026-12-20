import {
  type Store,
  type StoreManager,
} from '@pimiento/backend-store-store-grpc';

export class StoreFixtures {
  public static get any(): Store {
    const fixture: Store = {
      id: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      name: 'Acme Outlet North',
    };

    return fixture;
  }

  public static get anyManager(): StoreManager {
    const fixture: StoreManager = {
      storeId: StoreFixtures.any.id,
      userId: '1b4e28ba-2fa1-41d2-883f-0016d3cca427',
    };

    return fixture;
  }

  public static get anotherManager(): StoreManager {
    const fixture: StoreManager = {
      storeId: StoreFixtures.any.id,
      userId: '6f9619ff-8b86-4d01-b42d-00cf4fc964ff',
    };

    return fixture;
  }

  public static get withNameRenamed(): Store {
    const fixture: Store = {
      ...StoreFixtures.any,
      name: 'Acme Outlet South',
    };

    return fixture;
  }
}

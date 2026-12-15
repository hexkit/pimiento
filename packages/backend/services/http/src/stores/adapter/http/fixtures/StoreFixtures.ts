import { type Store } from '@pimiento/backend-store-application';

export class StoreFixtures {
  public static get any(): Store {
    const fixture: Store = {
      id: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      name: 'Acme Outlet North',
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

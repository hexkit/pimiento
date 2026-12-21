import {
  type Store,
  type StoreManagerList,
  type StorePage,
} from '@pimiento/backend-http';

import { UserFixtures } from '../../users/fixtures/UserFixtures.ts';
import { type StoreAdministration } from '../models/StoreAdministration.ts';
import { type StoreManagerProfile } from '../models/StoreManagerProfile.ts';

export class StoreFixtures {
  public static get any(): Store {
    const fixture: Store = {
      id: '0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f',
      name: 'Pimiento Market',
    };

    return fixture;
  }

  public static get anyAdministration(): StoreAdministration {
    const fixture: StoreAdministration = {
      managers: [StoreFixtures.anyManagerProfile],
      store: StoreFixtures.any,
    };

    return fixture;
  }

  public static get anyManagerList(): StoreManagerList {
    const fixture: StoreManagerList = {
      managers: [{ userId: UserFixtures.any.id }],
    };

    return fixture;
  }

  public static get anyManagerProfile(): StoreManagerProfile {
    const fixture: StoreManagerProfile = {
      email: UserFixtures.any.email,
      userId: UserFixtures.any.id,
    };

    return fixture;
  }

  public static get anyPage(): StorePage {
    const fixture: StorePage = {
      items: [StoreFixtures.any],
      page: 1,
      pageSize: 20,
    };

    return fixture;
  }

  public static get withManagerProfileEmailUndefined(): StoreManagerProfile {
    const fixture: StoreManagerProfile = {
      ...StoreFixtures.anyManagerProfile,
      email: undefined,
    };

    return fixture;
  }
}

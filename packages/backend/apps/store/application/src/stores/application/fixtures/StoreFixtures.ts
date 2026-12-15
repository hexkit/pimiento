import { type Store } from '../../domain/models/Store.js';
import { type StoreToCreate } from '../models/StoreToCreate.js';
import { type StoreToUpdate } from '../models/StoreToUpdate.js';

export class StoreFixtures {
  public static get any(): Store {
    const fixture: Store = {
      id: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      name: 'Acme Outlet North',
    };

    return fixture;
  }

  public static get anyToCreate(): StoreToCreate {
    const fixture: StoreToCreate = {
      name: StoreFixtures.any.name,
    };

    return fixture;
  }

  public static get anyToUpdate(): StoreToUpdate {
    const fixture: StoreToUpdate = {
      id: StoreFixtures.any.id,
      name: StoreFixtures.withNameRenamed.name,
    };

    return fixture;
  }

  public static get other(): Store {
    const fixture: Store = {
      id: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
      name: 'Pimientos Ñandú 東京',
    };

    return fixture;
  }

  public static get withIdMalformed(): Store {
    const fixture: Store = {
      ...StoreFixtures.any,
      id: 'not-a-uuid',
    };

    return fixture;
  }

  public static get withIdUppercase(): Store {
    const fixture: Store = {
      ...StoreFixtures.any,
      id: StoreFixtures.any.id.toUpperCase(),
    };

    return fixture;
  }

  public static get withNameInvalid(): Store {
    const fixture: Store = {
      ...StoreFixtures.any,
      name: ' Acme',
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

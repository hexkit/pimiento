import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { ServiceZoneFindQuery } from '../../../serviceZones/application/models/ServiceZoneFindQuery.js';
import { ServiceZoneNotFoundError } from '../../../serviceZones/application/models/ServiceZoneNotFoundError.js';
import {
  type ServiceZonePersistenceOutputPort,
  serviceZonePersistenceOutputPortIdentifier,
} from '../../../serviceZones/application/ports/ServiceZonePersistenceOutputPort.js';
import { type ServiceZone } from '../../../serviceZones/domain/models/ServiceZone.js';
import { ShippingProfileFindQuery } from '../../../shippingProfiles/application/models/ShippingProfileFindQuery.js';
import { ShippingProfileNotFoundError } from '../../../shippingProfiles/application/models/ShippingProfileNotFoundError.js';
import {
  type ShippingProfilePersistenceOutputPort,
  shippingProfilePersistenceOutputPortIdentifier,
} from '../../../shippingProfiles/application/ports/ShippingProfilePersistenceOutputPort.js';
import { type ShippingProfile } from '../../../shippingProfiles/domain/models/ShippingProfile.js';
import { countDistinctIds } from '../../../uuid/domain/calculations/countDistinctIds.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type ShippingOption } from '../../domain/models/ShippingOption.js';
import { ShippingOptionFindQuery } from '../models/ShippingOptionFindQuery.js';
import { ShippingOptionNotFoundError } from '../models/ShippingOptionNotFoundError.js';
import {
  type ShippingOptionPersistenceOutputPort,
  shippingOptionPersistenceOutputPortIdentifier,
} from '../ports/ShippingOptionPersistenceOutputPort.js';

@injectable()
export class ShippingOptionScopeService {
  readonly #serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort;
  readonly #shippingOptionPersistenceOutputPort: ShippingOptionPersistenceOutputPort;
  readonly #shippingProfilePersistenceOutputPort: ShippingProfilePersistenceOutputPort;

  constructor(
    @inject(serviceZonePersistenceOutputPortIdentifier)
    serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort,
    @inject(shippingOptionPersistenceOutputPortIdentifier)
    shippingOptionPersistenceOutputPort: ShippingOptionPersistenceOutputPort,
    @inject(shippingProfilePersistenceOutputPortIdentifier)
    shippingProfilePersistenceOutputPort: ShippingProfilePersistenceOutputPort,
  ) {
    this.#serviceZonePersistenceOutputPort = serviceZonePersistenceOutputPort;
    this.#shippingOptionPersistenceOutputPort =
      shippingOptionPersistenceOutputPort;
    this.#shippingProfilePersistenceOutputPort =
      shippingProfilePersistenceOutputPort;
  }

  public async assertServiceZonesOfStore(
    storeId: string,
    serviceZoneIds: readonly string[],
  ): Promise<void> {
    if (!isUuid(storeId) || !serviceZoneIds.every(isUuid)) {
      throw new ServiceZoneNotFoundError();
    }

    const serviceZones: ServiceZone[] =
      await this.#serviceZonePersistenceOutputPort.findMany(
        new ServiceZoneFindQuery({
          filters: {
            ids: serviceZoneIds,
            storeIds: [storeId],
          },
        }),
      );

    if (serviceZones.length < countDistinctIds(serviceZoneIds)) {
      throw new ServiceZoneNotFoundError();
    }
  }

  public async assertShippingProfilesOfStore(
    storeId: string,
    shippingProfileIds: readonly string[],
  ): Promise<void> {
    if (!isUuid(storeId) || !shippingProfileIds.every(isUuid)) {
      throw new ShippingProfileNotFoundError();
    }

    const shippingProfiles: ShippingProfile[] =
      await this.#shippingProfilePersistenceOutputPort.findMany(
        new ShippingProfileFindQuery({
          filters: {
            ids: shippingProfileIds,
            storeIds: [storeId],
          },
        }),
      );

    if (shippingProfiles.length < countDistinctIds(shippingProfileIds)) {
      throw new ShippingProfileNotFoundError();
    }
  }

  public async findShippingOptionsOfShippingProfile(
    storeId: string,
    shippingProfileId: string,
    shippingOptionIds: readonly string[],
  ): Promise<ShippingOption[]> {
    if (
      !isUuid(storeId) ||
      !isUuid(shippingProfileId) ||
      !shippingOptionIds.every(isUuid)
    ) {
      throw new ShippingOptionNotFoundError();
    }

    const shippingOptions: ShippingOption[] =
      await this.#shippingOptionPersistenceOutputPort.findMany(
        new ShippingOptionFindQuery({
          filters: {
            ids: shippingOptionIds,
            shippingProfileIds: [shippingProfileId],
            storeIds: [storeId],
          },
        }),
      );

    if (shippingOptions.length < countDistinctIds(shippingOptionIds)) {
      throw new ShippingOptionNotFoundError();
    }

    return shippingOptions;
  }
}

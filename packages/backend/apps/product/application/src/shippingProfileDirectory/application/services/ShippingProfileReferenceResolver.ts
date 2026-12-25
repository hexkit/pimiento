import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { ShippingProfileNotFoundError } from '../../../shippingProfileEntityRefs/application/models/ShippingProfileNotFoundError.js';
import {
  type ShippingProfileEntityRefPersistenceOutputPort,
  shippingProfileEntityRefPersistenceOutputPortIdentifier,
} from '../../../shippingProfileEntityRefs/application/ports/ShippingProfileEntityRefPersistenceOutputPort.js';
import { ShippingProfileEntityRefService } from '../../../shippingProfileEntityRefs/domain/services/ShippingProfileEntityRefService.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import {
  type ShippingProfileDirectoryOutputPort,
  shippingProfileDirectoryOutputPortIdentifier,
} from '../ports/ShippingProfileDirectoryOutputPort.js';

@injectable()
export class ShippingProfileReferenceResolver {
  readonly #shippingProfileDirectoryOutputPort: ShippingProfileDirectoryOutputPort;
  readonly #shippingProfileEntityRefPersistenceOutputPort: ShippingProfileEntityRefPersistenceOutputPort;
  readonly #shippingProfileEntityRefService: ShippingProfileEntityRefService =
    new ShippingProfileEntityRefService();

  constructor(
    @inject(shippingProfileDirectoryOutputPortIdentifier)
    shippingProfileDirectoryOutputPort: ShippingProfileDirectoryOutputPort,
    @inject(shippingProfileEntityRefPersistenceOutputPortIdentifier)
    shippingProfileEntityRefPersistenceOutputPort: ShippingProfileEntityRefPersistenceOutputPort,
  ) {
    this.#shippingProfileDirectoryOutputPort =
      shippingProfileDirectoryOutputPort;
    this.#shippingProfileEntityRefPersistenceOutputPort =
      shippingProfileEntityRefPersistenceOutputPort;
  }

  // A reference does not hold the store of the shipping profile, so the owner is asked even when the reference exists.
  public async resolve(
    storeId: string,
    shippingProfileIds: readonly string[],
  ): Promise<void> {
    if (shippingProfileIds.length === 0) {
      return;
    }

    if (!shippingProfileIds.every(isUuid)) {
      throw new ShippingProfileNotFoundError();
    }

    const ids: string[] =
      this.#shippingProfileEntityRefService.normalizeIds(shippingProfileIds);

    this.#assertAllIncluded(
      ids,
      await this.#shippingProfileDirectoryOutputPort.findExisting(storeId, ids),
    );

    this.#assertAllIncluded(
      ids,
      await this.#shippingProfileEntityRefPersistenceOutputPort.add(ids),
    );
  }

  #assertAllIncluded(
    ids: readonly string[],
    foundIds: readonly string[],
  ): void {
    if (ids.some((id: string): boolean => !foundIds.includes(id))) {
      throw new ShippingProfileNotFoundError();
    }
  }
}

import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { TaxClassNotFoundError } from '../../../taxClassEntityRefs/application/models/TaxClassNotFoundError.js';
import {
  type TaxClassEntityRefPersistenceOutputPort,
  taxClassEntityRefPersistenceOutputPortIdentifier,
} from '../../../taxClassEntityRefs/application/ports/TaxClassEntityRefPersistenceOutputPort.js';
import { TaxClassEntityRefService } from '../../../taxClassEntityRefs/domain/services/TaxClassEntityRefService.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import {
  type TaxClassDirectoryOutputPort,
  taxClassDirectoryOutputPortIdentifier,
} from '../ports/TaxClassDirectoryOutputPort.js';

@injectable()
export class TaxClassReferenceResolver {
  readonly #taxClassDirectoryOutputPort: TaxClassDirectoryOutputPort;
  readonly #taxClassEntityRefPersistenceOutputPort: TaxClassEntityRefPersistenceOutputPort;
  readonly #taxClassEntityRefService: TaxClassEntityRefService =
    new TaxClassEntityRefService();

  constructor(
    @inject(taxClassDirectoryOutputPortIdentifier)
    taxClassDirectoryOutputPort: TaxClassDirectoryOutputPort,
    @inject(taxClassEntityRefPersistenceOutputPortIdentifier)
    taxClassEntityRefPersistenceOutputPort: TaxClassEntityRefPersistenceOutputPort,
  ) {
    this.#taxClassDirectoryOutputPort = taxClassDirectoryOutputPort;
    this.#taxClassEntityRefPersistenceOutputPort =
      taxClassEntityRefPersistenceOutputPort;
  }

  // A reference does not hold the store of the tax class, so the owner is asked even when the reference exists.
  public async resolve(
    storeId: string,
    taxClassIds: readonly string[],
  ): Promise<void> {
    if (taxClassIds.length === 0) {
      return;
    }

    if (!taxClassIds.every(isUuid)) {
      throw new TaxClassNotFoundError();
    }

    const ids: string[] =
      this.#taxClassEntityRefService.normalizeIds(taxClassIds);

    this.#assertAllIncluded(
      ids,
      await this.#taxClassDirectoryOutputPort.findExisting(storeId, ids),
    );

    this.#assertAllIncluded(
      ids,
      await this.#taxClassEntityRefPersistenceOutputPort.add(ids),
    );
  }

  #assertAllIncluded(
    ids: readonly string[],
    foundIds: readonly string[],
  ): void {
    if (ids.some((id: string): boolean => !foundIds.includes(id))) {
      throw new TaxClassNotFoundError();
    }
  }
}

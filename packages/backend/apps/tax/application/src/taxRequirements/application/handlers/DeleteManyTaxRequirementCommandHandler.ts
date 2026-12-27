import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { countDistinctIds } from '../../../uuid/domain/calculations/countDistinctIds.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type TaxRequirement } from '../../domain/models/TaxRequirement.js';
import { DeleteManyTaxRequirementCommand } from '../models/DeleteManyTaxRequirementCommand.js';
import { TaxRequirementFindQuery } from '../models/TaxRequirementFindQuery.js';
import { TaxRequirementNotFoundError } from '../models/TaxRequirementNotFoundError.js';
import {
  type TaxRequirementPersistenceOutputPort,
  taxRequirementPersistenceOutputPortIdentifier,
} from '../ports/TaxRequirementPersistenceOutputPort.js';

@CommandHandler({
  command: DeleteManyTaxRequirementCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyTaxRequirementCommandHandler implements CqrsCommandHandler<DeleteManyTaxRequirementCommand> {
  readonly #taxRequirementPersistenceOutputPort: TaxRequirementPersistenceOutputPort;

  constructor(
    @inject(taxRequirementPersistenceOutputPortIdentifier)
    taxRequirementPersistenceOutputPort: TaxRequirementPersistenceOutputPort,
  ) {
    this.#taxRequirementPersistenceOutputPort =
      taxRequirementPersistenceOutputPort;
  }

  public async handle(command: DeleteManyTaxRequirementCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    await this.#assertTaxRequirementsOfStore(command);

    await this.#taxRequirementPersistenceOutputPort.deleteMany(command);
  }

  async #assertTaxRequirementsOfStore(
    command: DeleteManyTaxRequirementCommand,
  ): Promise<void> {
    if (!isUuid(command.storeId) || !command.ids.every(isUuid)) {
      throw new TaxRequirementNotFoundError();
    }

    const taxRequirements: TaxRequirement[] =
      await this.#taxRequirementPersistenceOutputPort.findMany(
        new TaxRequirementFindQuery({
          filters: { ids: command.ids, storeIds: [command.storeId] },
        }),
      );

    if (taxRequirements.length < countDistinctIds(command.ids)) {
      throw new TaxRequirementNotFoundError();
    }
  }
}

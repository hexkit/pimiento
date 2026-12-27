import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidName } from '../../../fields/domain/calculations/isValidName.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { areValidTaxRequirementSteps } from '../../domain/calculations/areValidTaxRequirementSteps.js';
import { TaxRequirementInvalidError } from '../models/TaxRequirementInvalidError.js';
import { TaxRequirementNotFoundError } from '../models/TaxRequirementNotFoundError.js';
import { UpdateTaxRequirementCommand } from '../models/UpdateTaxRequirementCommand.js';
import {
  type TaxRequirementPersistenceOutputPort,
  taxRequirementPersistenceOutputPortIdentifier,
} from '../ports/TaxRequirementPersistenceOutputPort.js';

@CommandHandler({
  command: UpdateTaxRequirementCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateTaxRequirementCommandHandler implements CqrsCommandHandler<UpdateTaxRequirementCommand> {
  readonly #taxRequirementPersistenceOutputPort: TaxRequirementPersistenceOutputPort;

  constructor(
    @inject(taxRequirementPersistenceOutputPortIdentifier)
    taxRequirementPersistenceOutputPort: TaxRequirementPersistenceOutputPort,
  ) {
    this.#taxRequirementPersistenceOutputPort =
      taxRequirementPersistenceOutputPort;
  }

  public async handle(command: UpdateTaxRequirementCommand): Promise<void> {
    if (!isUuid(command.id) || !isUuid(command.storeId)) {
      throw new TaxRequirementNotFoundError();
    }

    if (
      (command.name !== undefined && !isValidName(command.name)) ||
      (command.steps !== undefined &&
        !areValidTaxRequirementSteps(command.steps))
    ) {
      throw new TaxRequirementInvalidError();
    }

    await this.#taxRequirementPersistenceOutputPort.update(command);
  }
}

import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidName } from '../../../fields/domain/calculations/isValidName.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { TaxClassInvalidError } from '../models/TaxClassInvalidError.js';
import { TaxClassNotFoundError } from '../models/TaxClassNotFoundError.js';
import { UpdateTaxClassCommand } from '../models/UpdateTaxClassCommand.js';
import {
  type TaxClassPersistenceOutputPort,
  taxClassPersistenceOutputPortIdentifier,
} from '../ports/TaxClassPersistenceOutputPort.js';

@CommandHandler({
  command: UpdateTaxClassCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateTaxClassCommandHandler implements CqrsCommandHandler<UpdateTaxClassCommand> {
  readonly #taxClassPersistenceOutputPort: TaxClassPersistenceOutputPort;

  constructor(
    @inject(taxClassPersistenceOutputPortIdentifier)
    taxClassPersistenceOutputPort: TaxClassPersistenceOutputPort,
  ) {
    this.#taxClassPersistenceOutputPort = taxClassPersistenceOutputPort;
  }

  public async handle(command: UpdateTaxClassCommand): Promise<void> {
    if (!isUuid(command.id) || !isUuid(command.storeId)) {
      throw new TaxClassNotFoundError();
    }

    if (command.name !== undefined && !isValidName(command.name)) {
      throw new TaxClassInvalidError();
    }

    await this.#taxClassPersistenceOutputPort.update(command);
  }
}

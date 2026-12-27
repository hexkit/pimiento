import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { isValidTaxRequirementToCreate } from '../calculations/isValidTaxRequirementToCreate.js';
import { CreateManyTaxRequirementCommand } from '../models/CreateManyTaxRequirementCommand.js';
import { TaxRequirementInvalidError } from '../models/TaxRequirementInvalidError.js';
import {
  type TaxRequirementPersistenceOutputPort,
  taxRequirementPersistenceOutputPortIdentifier,
} from '../ports/TaxRequirementPersistenceOutputPort.js';

@CommandHandler({
  command: CreateManyTaxRequirementCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyTaxRequirementCommandHandler implements CqrsCommandHandler<CreateManyTaxRequirementCommand> {
  readonly #storeReferenceResolver: StoreReferenceResolver;
  readonly #taxRequirementPersistenceOutputPort: TaxRequirementPersistenceOutputPort;

  constructor(
    @inject(StoreReferenceResolver)
    storeReferenceResolver: StoreReferenceResolver,
    @inject(taxRequirementPersistenceOutputPortIdentifier)
    taxRequirementPersistenceOutputPort: TaxRequirementPersistenceOutputPort,
  ) {
    this.#storeReferenceResolver = storeReferenceResolver;
    this.#taxRequirementPersistenceOutputPort =
      taxRequirementPersistenceOutputPort;
  }

  public async handle(command: CreateManyTaxRequirementCommand): Promise<void> {
    if (command.taxRequirements.length === 0) {
      return;
    }

    if (!command.taxRequirements.every(isValidTaxRequirementToCreate)) {
      throw new TaxRequirementInvalidError();
    }

    await this.#taxRequirementPersistenceOutputPort.createMany(
      new CreateManyTaxRequirementCommand({
        storeId: await this.#storeReferenceResolver.resolve(command.storeId),
        taxRequirements: command.taxRequirements,
      }),
    );
  }
}

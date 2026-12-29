import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidName } from '../../../fields/domain/calculations/isValidName.js';
import { StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { CreateManyTaxClassCommand } from '../models/CreateManyTaxClassCommand.js';
import { type CreateTaxClassCommand } from '../models/CreateTaxClassCommand.js';
import { TaxClassInvalidError } from '../models/TaxClassInvalidError.js';
import {
  type TaxClassEventOutputPort,
  taxClassEventOutputPortIdentifier,
} from '../ports/TaxClassEventOutputPort.js';
import {
  type TaxClassPersistenceOutputPort,
  taxClassPersistenceOutputPortIdentifier,
} from '../ports/TaxClassPersistenceOutputPort.js';

@CommandHandler({
  command: CreateManyTaxClassCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyTaxClassCommandHandler implements CqrsCommandHandler<CreateManyTaxClassCommand> {
  readonly #storeReferenceResolver: StoreReferenceResolver;
  readonly #taxClassEventOutputPort: TaxClassEventOutputPort;
  readonly #taxClassPersistenceOutputPort: TaxClassPersistenceOutputPort;

  constructor(
    @inject(StoreReferenceResolver)
    storeReferenceResolver: StoreReferenceResolver,
    @inject(taxClassPersistenceOutputPortIdentifier)
    taxClassPersistenceOutputPort: TaxClassPersistenceOutputPort,
    @inject(taxClassEventOutputPortIdentifier)
    taxClassEventOutputPort: TaxClassEventOutputPort,
  ) {
    this.#storeReferenceResolver = storeReferenceResolver;
    this.#taxClassEventOutputPort = taxClassEventOutputPort;
    this.#taxClassPersistenceOutputPort = taxClassPersistenceOutputPort;
  }

  public async handle(command: CreateManyTaxClassCommand): Promise<void> {
    if (command.taxClasses.length === 0) {
      return;
    }

    if (
      !command.taxClasses.every((taxClass: CreateTaxClassCommand): boolean =>
        isValidName(taxClass.name),
      )
    ) {
      throw new TaxClassInvalidError();
    }

    await this.#taxClassPersistenceOutputPort.createMany(
      new CreateManyTaxClassCommand({
        storeId: await this.#storeReferenceResolver.resolve(command.storeId),
        taxClasses: command.taxClasses,
      }),
    );

    await this.#taxClassEventOutputPort.publishCreated(
      command.taxClasses.map(
        (taxClass: CreateTaxClassCommand): string => taxClass.id,
      ),
    );
  }
}

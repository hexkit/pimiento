import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { isValidTaxZoneToCreate } from '../calculations/isValidTaxZoneToCreate.js';
import { CreateManyTaxZoneCommand } from '../models/CreateManyTaxZoneCommand.js';
import { TaxZoneInvalidError } from '../models/TaxZoneInvalidError.js';
import {
  type TaxZonePersistenceOutputPort,
  taxZonePersistenceOutputPortIdentifier,
} from '../ports/TaxZonePersistenceOutputPort.js';

@CommandHandler({
  command: CreateManyTaxZoneCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyTaxZoneCommandHandler implements CqrsCommandHandler<CreateManyTaxZoneCommand> {
  readonly #storeReferenceResolver: StoreReferenceResolver;
  readonly #taxZonePersistenceOutputPort: TaxZonePersistenceOutputPort;

  constructor(
    @inject(StoreReferenceResolver)
    storeReferenceResolver: StoreReferenceResolver,
    @inject(taxZonePersistenceOutputPortIdentifier)
    taxZonePersistenceOutputPort: TaxZonePersistenceOutputPort,
  ) {
    this.#storeReferenceResolver = storeReferenceResolver;
    this.#taxZonePersistenceOutputPort = taxZonePersistenceOutputPort;
  }

  public async handle(command: CreateManyTaxZoneCommand): Promise<void> {
    if (command.taxZones.length === 0) {
      return;
    }

    if (!command.taxZones.every(isValidTaxZoneToCreate)) {
      throw new TaxZoneInvalidError();
    }

    await this.#taxZonePersistenceOutputPort.createMany(
      new CreateManyTaxZoneCommand({
        storeId: await this.#storeReferenceResolver.resolve(command.storeId),
        taxZones: command.taxZones,
      }),
    );
  }
}

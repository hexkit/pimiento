import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { countDistinctIds } from '../../../uuid/domain/calculations/countDistinctIds.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type TaxClass } from '../../domain/models/TaxClass.js';
import { DeleteManyTaxClassCommand } from '../models/DeleteManyTaxClassCommand.js';
import { TaxClassFindQuery } from '../models/TaxClassFindQuery.js';
import { TaxClassNotFoundError } from '../models/TaxClassNotFoundError.js';
import {
  type TaxClassEventOutputPort,
  taxClassEventOutputPortIdentifier,
} from '../ports/TaxClassEventOutputPort.js';
import {
  type TaxClassPersistenceOutputPort,
  taxClassPersistenceOutputPortIdentifier,
} from '../ports/TaxClassPersistenceOutputPort.js';

@CommandHandler({
  command: DeleteManyTaxClassCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyTaxClassCommandHandler implements CqrsCommandHandler<DeleteManyTaxClassCommand> {
  readonly #taxClassEventOutputPort: TaxClassEventOutputPort;
  readonly #taxClassPersistenceOutputPort: TaxClassPersistenceOutputPort;

  constructor(
    @inject(taxClassPersistenceOutputPortIdentifier)
    taxClassPersistenceOutputPort: TaxClassPersistenceOutputPort,
    @inject(taxClassEventOutputPortIdentifier)
    taxClassEventOutputPort: TaxClassEventOutputPort,
  ) {
    this.#taxClassEventOutputPort = taxClassEventOutputPort;
    this.#taxClassPersistenceOutputPort = taxClassPersistenceOutputPort;
  }

  public async handle(command: DeleteManyTaxClassCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    const taxClasses: TaxClass[] = await this.#findTaxClassesOfStore(command);

    await this.#taxClassPersistenceOutputPort.deleteMany(command);

    await this.#taxClassEventOutputPort.publishDeleted(
      taxClasses.map((taxClass: TaxClass): string => taxClass.id),
    );
  }

  async #findTaxClassesOfStore(
    command: DeleteManyTaxClassCommand,
  ): Promise<TaxClass[]> {
    if (!isUuid(command.storeId) || !command.ids.every(isUuid)) {
      throw new TaxClassNotFoundError();
    }

    const taxClasses: TaxClass[] =
      await this.#taxClassPersistenceOutputPort.findMany(
        new TaxClassFindQuery({
          filters: { ids: command.ids, storeIds: [command.storeId] },
        }),
      );

    if (taxClasses.length < countDistinctIds(command.ids)) {
      throw new TaxClassNotFoundError();
    }

    return taxClasses;
  }
}

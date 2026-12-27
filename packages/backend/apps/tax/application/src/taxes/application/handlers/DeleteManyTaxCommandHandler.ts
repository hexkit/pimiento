import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { countDistinctIds } from '../../../uuid/domain/calculations/countDistinctIds.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type Tax } from '../../domain/models/Tax.js';
import { DeleteManyTaxCommand } from '../models/DeleteManyTaxCommand.js';
import { TaxFindQuery } from '../models/TaxFindQuery.js';
import { TaxNotFoundError } from '../models/TaxNotFoundError.js';
import {
  type TaxPersistenceOutputPort,
  taxPersistenceOutputPortIdentifier,
} from '../ports/TaxPersistenceOutputPort.js';

@CommandHandler({
  command: DeleteManyTaxCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyTaxCommandHandler implements CqrsCommandHandler<DeleteManyTaxCommand> {
  readonly #taxPersistenceOutputPort: TaxPersistenceOutputPort;

  constructor(
    @inject(taxPersistenceOutputPortIdentifier)
    taxPersistenceOutputPort: TaxPersistenceOutputPort,
  ) {
    this.#taxPersistenceOutputPort = taxPersistenceOutputPort;
  }

  public async handle(command: DeleteManyTaxCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    await this.#assertTaxesOfStore(command);

    await this.#taxPersistenceOutputPort.deleteMany(command);
  }

  async #assertTaxesOfStore(command: DeleteManyTaxCommand): Promise<void> {
    if (!isUuid(command.storeId) || !command.ids.every(isUuid)) {
      throw new TaxNotFoundError();
    }

    const taxes: Tax[] = await this.#taxPersistenceOutputPort.findMany(
      new TaxFindQuery({
        filters: { ids: command.ids, storeIds: [command.storeId] },
      }),
    );

    if (taxes.length < countDistinctIds(command.ids)) {
      throw new TaxNotFoundError();
    }
  }
}

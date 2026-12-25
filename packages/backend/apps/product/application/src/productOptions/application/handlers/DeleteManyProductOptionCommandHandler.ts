import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { countDistinctIds } from '../../../uuid/domain/calculations/countDistinctIds.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type ProductOption } from '../../domain/models/ProductOption.js';
import { DeleteManyProductOptionCommand } from '../models/DeleteManyProductOptionCommand.js';
import { ProductOptionFindQuery } from '../models/ProductOptionFindQuery.js';
import { ProductOptionNotFoundError } from '../models/ProductOptionNotFoundError.js';
import {
  type ProductOptionPersistenceOutputPort,
  productOptionPersistenceOutputPortIdentifier,
} from '../ports/ProductOptionPersistenceOutputPort.js';

@CommandHandler({
  command: DeleteManyProductOptionCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyProductOptionCommandHandler implements CqrsCommandHandler<DeleteManyProductOptionCommand> {
  readonly #productOptionPersistenceOutputPort: ProductOptionPersistenceOutputPort;

  constructor(
    @inject(productOptionPersistenceOutputPortIdentifier)
    productOptionPersistenceOutputPort: ProductOptionPersistenceOutputPort,
  ) {
    this.#productOptionPersistenceOutputPort =
      productOptionPersistenceOutputPort;
  }

  public async handle(command: DeleteManyProductOptionCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    await this.#assertProductOptionsOfStore(command);

    await this.#productOptionPersistenceOutputPort.deleteMany(command);
  }

  async #assertProductOptionsOfStore(
    command: DeleteManyProductOptionCommand,
  ): Promise<void> {
    if (!isUuid(command.storeId) || !command.ids.every(isUuid)) {
      throw new ProductOptionNotFoundError();
    }

    const productOptions: ProductOption[] =
      await this.#productOptionPersistenceOutputPort.findMany(
        new ProductOptionFindQuery({
          filters: {
            ids: command.ids,
            storeIds: [command.storeId],
          },
        }),
      );

    if (productOptions.length < countDistinctIds(command.ids)) {
      throw new ProductOptionNotFoundError();
    }
  }
}

import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { countDistinctIds } from '../../../uuid/domain/calculations/countDistinctIds.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type ProductType } from '../../domain/models/ProductType.js';
import { DeleteManyProductTypeCommand } from '../models/DeleteManyProductTypeCommand.js';
import { ProductTypeFindQuery } from '../models/ProductTypeFindQuery.js';
import { ProductTypeNotFoundError } from '../models/ProductTypeNotFoundError.js';
import {
  type ProductTypePersistenceOutputPort,
  productTypePersistenceOutputPortIdentifier,
} from '../ports/ProductTypePersistenceOutputPort.js';

@CommandHandler({
  command: DeleteManyProductTypeCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyProductTypeCommandHandler implements CqrsCommandHandler<DeleteManyProductTypeCommand> {
  readonly #productTypePersistenceOutputPort: ProductTypePersistenceOutputPort;

  constructor(
    @inject(productTypePersistenceOutputPortIdentifier)
    productTypePersistenceOutputPort: ProductTypePersistenceOutputPort,
  ) {
    this.#productTypePersistenceOutputPort = productTypePersistenceOutputPort;
  }

  public async handle(command: DeleteManyProductTypeCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    await this.#assertProductTypesOfStore(command);

    await this.#productTypePersistenceOutputPort.deleteMany(command);
  }

  async #assertProductTypesOfStore(
    command: DeleteManyProductTypeCommand,
  ): Promise<void> {
    if (!isUuid(command.storeId) || !command.ids.every(isUuid)) {
      throw new ProductTypeNotFoundError();
    }

    const productTypes: ProductType[] =
      await this.#productTypePersistenceOutputPort.findMany(
        new ProductTypeFindQuery({
          filters: {
            ids: command.ids,
            storeIds: [command.storeId],
          },
        }),
      );

    if (productTypes.length < countDistinctIds(command.ids)) {
      throw new ProductTypeNotFoundError();
    }
  }
}

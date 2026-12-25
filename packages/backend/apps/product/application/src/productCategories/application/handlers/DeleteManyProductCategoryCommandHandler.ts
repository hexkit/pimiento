import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { countDistinctIds } from '../../../uuid/domain/calculations/countDistinctIds.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type ProductCategory } from '../../domain/models/ProductCategory.js';
import { DeleteManyProductCategoryCommand } from '../models/DeleteManyProductCategoryCommand.js';
import { ProductCategoryFindQuery } from '../models/ProductCategoryFindQuery.js';
import { ProductCategoryNotFoundError } from '../models/ProductCategoryNotFoundError.js';
import {
  type ProductCategoryPersistenceOutputPort,
  productCategoryPersistenceOutputPortIdentifier,
} from '../ports/ProductCategoryPersistenceOutputPort.js';

@CommandHandler({
  command: DeleteManyProductCategoryCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyProductCategoryCommandHandler implements CqrsCommandHandler<DeleteManyProductCategoryCommand> {
  readonly #productCategoryPersistenceOutputPort: ProductCategoryPersistenceOutputPort;

  constructor(
    @inject(productCategoryPersistenceOutputPortIdentifier)
    productCategoryPersistenceOutputPort: ProductCategoryPersistenceOutputPort,
  ) {
    this.#productCategoryPersistenceOutputPort =
      productCategoryPersistenceOutputPort;
  }

  public async handle(
    command: DeleteManyProductCategoryCommand,
  ): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    await this.#assertProductCategoriesOfStore(command);

    await this.#productCategoryPersistenceOutputPort.deleteMany(command);
  }

  async #assertProductCategoriesOfStore(
    command: DeleteManyProductCategoryCommand,
  ): Promise<void> {
    if (!isUuid(command.storeId) || !command.ids.every(isUuid)) {
      throw new ProductCategoryNotFoundError();
    }

    const productCategories: ProductCategory[] =
      await this.#productCategoryPersistenceOutputPort.findMany(
        new ProductCategoryFindQuery({
          filters: {
            ids: command.ids,
            storeIds: [command.storeId],
          },
        }),
      );

    if (productCategories.length < countDistinctIds(command.ids)) {
      throw new ProductCategoryNotFoundError();
    }
  }
}

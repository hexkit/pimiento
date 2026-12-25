import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { countDistinctIds } from '../../../uuid/domain/calculations/countDistinctIds.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type Product } from '../../domain/models/Product.js';
import { DeleteManyProductCommand } from '../models/DeleteManyProductCommand.js';
import { ProductFindQuery } from '../models/ProductFindQuery.js';
import { ProductNotFoundError } from '../models/ProductNotFoundError.js';
import {
  type ProductPersistenceOutputPort,
  productPersistenceOutputPortIdentifier,
} from '../ports/ProductPersistenceOutputPort.js';
import { ProductRemovalService } from '../services/ProductRemovalService.js';

@CommandHandler({
  command: DeleteManyProductCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyProductCommandHandler implements CqrsCommandHandler<DeleteManyProductCommand> {
  readonly #productPersistenceOutputPort: ProductPersistenceOutputPort;
  readonly #productRemovalService: ProductRemovalService;

  constructor(
    @inject(productPersistenceOutputPortIdentifier)
    productPersistenceOutputPort: ProductPersistenceOutputPort,
    @inject(ProductRemovalService)
    productRemovalService: ProductRemovalService,
  ) {
    this.#productPersistenceOutputPort = productPersistenceOutputPort;
    this.#productRemovalService = productRemovalService;
  }

  public async handle(command: DeleteManyProductCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    await this.#productRemovalService.remove(
      await this.#findProductsOfStore(command),
    );
  }

  async #findProductsOfStore(
    command: DeleteManyProductCommand,
  ): Promise<Product[]> {
    if (!isUuid(command.storeId) || !command.ids.every(isUuid)) {
      throw new ProductNotFoundError();
    }

    const products: Product[] =
      await this.#productPersistenceOutputPort.findMany(
        new ProductFindQuery({
          filters: { ids: command.ids, storeIds: [command.storeId] },
        }),
      );

    if (products.length < countDistinctIds(command.ids)) {
      throw new ProductNotFoundError();
    }

    return products;
  }
}

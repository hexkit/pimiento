import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ProductFindQuery } from '../../../products/application/models/ProductFindQuery.js';
import {
  type ProductPersistenceOutputPort,
  productPersistenceOutputPortIdentifier,
} from '../../../products/application/ports/ProductPersistenceOutputPort.js';
import { type Product } from '../../../products/domain/models/Product.js';
import { ProductStatus } from '../../../products/domain/models/ProductStatus.js';
import { RebuildIndexedProductsCommand } from '../models/RebuildIndexedProductsCommand.js';
import {
  type IndexedProductPersistenceOutputPort,
  indexedProductPersistenceOutputPortIdentifier,
} from '../ports/IndexedProductPersistenceOutputPort.js';
import {
  type SnapshotVersionOutputPort,
  snapshotVersionOutputPortIdentifier,
} from '../ports/SnapshotVersionOutputPort.js';
import { IndexedProductSynchronizationService } from '../services/IndexedProductSynchronizationService.js';

@CommandHandler({
  command: RebuildIndexedProductsCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class RebuildIndexedProductsCommandHandler implements CqrsCommandHandler<RebuildIndexedProductsCommand> {
  readonly #indexedProductPersistenceOutputPort: IndexedProductPersistenceOutputPort;
  readonly #indexedProductSynchronizationService: IndexedProductSynchronizationService;
  readonly #productPersistenceOutputPort: ProductPersistenceOutputPort;
  readonly #snapshotVersionOutputPort: SnapshotVersionOutputPort;

  constructor(
    @inject(indexedProductPersistenceOutputPortIdentifier)
    indexedProductPersistenceOutputPort: IndexedProductPersistenceOutputPort,
    @inject(IndexedProductSynchronizationService)
    indexedProductSynchronizationService: IndexedProductSynchronizationService,
    @inject(productPersistenceOutputPortIdentifier)
    productPersistenceOutputPort: ProductPersistenceOutputPort,
    @inject(snapshotVersionOutputPortIdentifier)
    snapshotVersionOutputPort: SnapshotVersionOutputPort,
  ) {
    this.#indexedProductPersistenceOutputPort =
      indexedProductPersistenceOutputPort;
    this.#indexedProductSynchronizationService =
      indexedProductSynchronizationService;
    this.#productPersistenceOutputPort = productPersistenceOutputPort;
    this.#snapshotVersionOutputPort = snapshotVersionOutputPort;
  }

  public async handle(_command: RebuildIndexedProductsCommand): Promise<void> {
    const startVersion: number = await this.#snapshotVersionOutputPort.take();

    const publishedProducts: Product[] =
      await this.#productPersistenceOutputPort.findMany(
        new ProductFindQuery({
          filters: { statuses: [ProductStatus.published] },
        }),
      );

    await this.#indexedProductSynchronizationService.synchronizeMany(
      publishedProducts.map((product: Product): string => product.id),
    );

    await this.#indexedProductPersistenceOutputPort.deleteOlderThan(
      startVersion,
    );
  }
}

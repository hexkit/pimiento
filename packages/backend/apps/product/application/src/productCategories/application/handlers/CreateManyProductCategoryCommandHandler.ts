import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isUnsetOr } from '../../../fields/domain/calculations/isUnsetOr.js';
import { ProductInvalidError } from '../../../products/application/models/ProductInvalidError.js';
import { StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { areValidProductCategoryFields } from '../../domain/calculations/areValidProductCategoryFields.js';
import { CreateManyProductCategoryCommand } from '../models/CreateManyProductCategoryCommand.js';
import { type CreateProductCategoryCommand } from '../models/CreateProductCategoryCommand.js';
import { ProductCategoryNotFoundError } from '../models/ProductCategoryNotFoundError.js';
import {
  type ProductCategoryPersistenceOutputPort,
  productCategoryPersistenceOutputPortIdentifier,
} from '../ports/ProductCategoryPersistenceOutputPort.js';

@CommandHandler({
  command: CreateManyProductCategoryCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyProductCategoryCommandHandler implements CqrsCommandHandler<CreateManyProductCategoryCommand> {
  readonly #productCategoryPersistenceOutputPort: ProductCategoryPersistenceOutputPort;
  readonly #storeReferenceResolver: StoreReferenceResolver;

  constructor(
    @inject(productCategoryPersistenceOutputPortIdentifier)
    productCategoryPersistenceOutputPort: ProductCategoryPersistenceOutputPort,
    @inject(StoreReferenceResolver)
    storeReferenceResolver: StoreReferenceResolver,
  ) {
    this.#productCategoryPersistenceOutputPort =
      productCategoryPersistenceOutputPort;
    this.#storeReferenceResolver = storeReferenceResolver;
  }

  public async handle(
    command: CreateManyProductCategoryCommand,
  ): Promise<void> {
    if (command.productCategories.length === 0) {
      return;
    }

    if (!command.productCategories.every(areValidProductCategoryFields)) {
      throw new ProductInvalidError();
    }

    if (
      !command.productCategories.every(
        (productCategory: CreateProductCategoryCommand): boolean =>
          isUnsetOr(productCategory.parentCategoryId, isUuid),
      )
    ) {
      throw new ProductCategoryNotFoundError();
    }

    const productCategories: CreateProductCategoryCommand[] =
      await this.#storeReferenceResolver.resolve(command.productCategories);

    await this.#productCategoryPersistenceOutputPort.createMany(
      new CreateManyProductCategoryCommand(productCategories),
    );
  }
}

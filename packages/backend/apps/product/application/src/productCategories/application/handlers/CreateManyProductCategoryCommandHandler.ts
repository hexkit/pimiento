import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isUnsetOr } from '../../../fields/domain/calculations/isUnsetOr.js';
import { ProductInvalidError } from '../../../products/application/models/ProductInvalidError.js';
import { StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { TaxClassReferenceResolver } from '../../../taxClassDirectory/application/services/TaxClassReferenceResolver.js';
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
  readonly #taxClassReferenceResolver: TaxClassReferenceResolver;

  constructor(
    @inject(productCategoryPersistenceOutputPortIdentifier)
    productCategoryPersistenceOutputPort: ProductCategoryPersistenceOutputPort,
    @inject(StoreReferenceResolver)
    storeReferenceResolver: StoreReferenceResolver,
    @inject(TaxClassReferenceResolver)
    taxClassReferenceResolver: TaxClassReferenceResolver,
  ) {
    this.#productCategoryPersistenceOutputPort =
      productCategoryPersistenceOutputPort;
    this.#storeReferenceResolver = storeReferenceResolver;
    this.#taxClassReferenceResolver = taxClassReferenceResolver;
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

    await this.#resolveTaxClasses(productCategories);

    await this.#productCategoryPersistenceOutputPort.createMany(
      new CreateManyProductCategoryCommand(productCategories),
    );
  }

  async #resolveTaxClasses(
    productCategories: readonly CreateProductCategoryCommand[],
  ): Promise<void> {
    const taxClassIdsByStoreId: Map<string, string[]> = new Map();

    for (const { storeId, taxClassId } of productCategories) {
      if (taxClassId !== null) {
        taxClassIdsByStoreId.set(storeId, [
          ...(taxClassIdsByStoreId.get(storeId) ?? []),
          taxClassId,
        ]);
      }
    }

    for (const [storeId, taxClassIds] of taxClassIdsByStoreId) {
      await this.#taxClassReferenceResolver.resolve(storeId, taxClassIds);
    }
  }
}

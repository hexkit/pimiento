import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isUnsetOr } from '../../../fields/domain/calculations/isUnsetOr.js';
import { ProductInvalidError } from '../../../products/application/models/ProductInvalidError.js';
import { TaxClassReferenceResolver } from '../../../taxClassDirectory/application/services/TaxClassReferenceResolver.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { areValidProductCategoryFields } from '../../domain/calculations/areValidProductCategoryFields.js';
import { ProductCategoryNotFoundError } from '../models/ProductCategoryNotFoundError.js';
import { UpdateProductCategoryCommand } from '../models/UpdateProductCategoryCommand.js';
import {
  type ProductCategoryPersistenceOutputPort,
  productCategoryPersistenceOutputPortIdentifier,
} from '../ports/ProductCategoryPersistenceOutputPort.js';

@CommandHandler({
  command: UpdateProductCategoryCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateProductCategoryCommandHandler implements CqrsCommandHandler<UpdateProductCategoryCommand> {
  readonly #productCategoryPersistenceOutputPort: ProductCategoryPersistenceOutputPort;
  readonly #taxClassReferenceResolver: TaxClassReferenceResolver;

  constructor(
    @inject(productCategoryPersistenceOutputPortIdentifier)
    productCategoryPersistenceOutputPort: ProductCategoryPersistenceOutputPort,
    @inject(TaxClassReferenceResolver)
    taxClassReferenceResolver: TaxClassReferenceResolver,
  ) {
    this.#productCategoryPersistenceOutputPort =
      productCategoryPersistenceOutputPort;
    this.#taxClassReferenceResolver = taxClassReferenceResolver;
  }

  public async handle(command: UpdateProductCategoryCommand): Promise<void> {
    if (
      !isUuid(command.id) ||
      !isUuid(command.storeId) ||
      !isUnsetOr(command.parentCategoryId, isUuid)
    ) {
      throw new ProductCategoryNotFoundError();
    }

    if (!areValidProductCategoryFields(command)) {
      throw new ProductInvalidError();
    }

    if (command.taxClassId !== undefined && command.taxClassId !== null) {
      await this.#taxClassReferenceResolver.resolve(command.storeId, [
        command.taxClassId,
      ]);
    }

    await this.#productCategoryPersistenceOutputPort.update(command);
  }
}

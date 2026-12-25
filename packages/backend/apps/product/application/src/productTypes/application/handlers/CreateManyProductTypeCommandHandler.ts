import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ProductInvalidError } from '../../../products/application/models/ProductInvalidError.js';
import { StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { isValidProductTypeValue } from '../../domain/calculations/isValidProductTypeValue.js';
import { CreateManyProductTypeCommand } from '../models/CreateManyProductTypeCommand.js';
import { type CreateProductTypeCommand } from '../models/CreateProductTypeCommand.js';
import {
  type ProductTypePersistenceOutputPort,
  productTypePersistenceOutputPortIdentifier,
} from '../ports/ProductTypePersistenceOutputPort.js';

@CommandHandler({
  command: CreateManyProductTypeCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyProductTypeCommandHandler implements CqrsCommandHandler<CreateManyProductTypeCommand> {
  readonly #productTypePersistenceOutputPort: ProductTypePersistenceOutputPort;
  readonly #storeReferenceResolver: StoreReferenceResolver;

  constructor(
    @inject(productTypePersistenceOutputPortIdentifier)
    productTypePersistenceOutputPort: ProductTypePersistenceOutputPort,
    @inject(StoreReferenceResolver)
    storeReferenceResolver: StoreReferenceResolver,
  ) {
    this.#productTypePersistenceOutputPort = productTypePersistenceOutputPort;
    this.#storeReferenceResolver = storeReferenceResolver;
  }

  public async handle(command: CreateManyProductTypeCommand): Promise<void> {
    if (command.productTypes.length === 0) {
      return;
    }

    if (
      !command.productTypes.every(
        (productType: CreateProductTypeCommand): boolean =>
          isValidProductTypeValue(productType.value),
      )
    ) {
      throw new ProductInvalidError();
    }

    const productTypes: CreateProductTypeCommand[] =
      await this.#storeReferenceResolver.resolve(command.productTypes);

    await this.#productTypePersistenceOutputPort.createMany(
      new CreateManyProductTypeCommand(productTypes),
    );
  }
}

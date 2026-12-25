import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ProductInvalidError } from '../../../products/application/models/ProductInvalidError.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { isValidProductTypeValue } from '../../domain/calculations/isValidProductTypeValue.js';
import { ProductTypeNotFoundError } from '../models/ProductTypeNotFoundError.js';
import { UpdateProductTypeCommand } from '../models/UpdateProductTypeCommand.js';
import {
  type ProductTypePersistenceOutputPort,
  productTypePersistenceOutputPortIdentifier,
} from '../ports/ProductTypePersistenceOutputPort.js';

@CommandHandler({
  command: UpdateProductTypeCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateProductTypeCommandHandler implements CqrsCommandHandler<UpdateProductTypeCommand> {
  readonly #productTypePersistenceOutputPort: ProductTypePersistenceOutputPort;

  constructor(
    @inject(productTypePersistenceOutputPortIdentifier)
    productTypePersistenceOutputPort: ProductTypePersistenceOutputPort,
  ) {
    this.#productTypePersistenceOutputPort = productTypePersistenceOutputPort;
  }

  public async handle(command: UpdateProductTypeCommand): Promise<void> {
    if (!isUuid(command.id) || !isUuid(command.storeId)) {
      throw new ProductTypeNotFoundError();
    }

    if (!isValidProductTypeValue(command.value)) {
      throw new ProductInvalidError();
    }

    await this.#productTypePersistenceOutputPort.update(command);
  }
}

import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ProductInvalidError } from '../../../products/application/models/ProductInvalidError.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { isValidProductTagValue } from '../../domain/calculations/isValidProductTagValue.js';
import { ProductTagNotFoundError } from '../models/ProductTagNotFoundError.js';
import { UpdateProductTagCommand } from '../models/UpdateProductTagCommand.js';
import {
  type ProductTagPersistenceOutputPort,
  productTagPersistenceOutputPortIdentifier,
} from '../ports/ProductTagPersistenceOutputPort.js';

@CommandHandler({
  command: UpdateProductTagCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateProductTagCommandHandler implements CqrsCommandHandler<UpdateProductTagCommand> {
  readonly #productTagPersistenceOutputPort: ProductTagPersistenceOutputPort;

  constructor(
    @inject(productTagPersistenceOutputPortIdentifier)
    productTagPersistenceOutputPort: ProductTagPersistenceOutputPort,
  ) {
    this.#productTagPersistenceOutputPort = productTagPersistenceOutputPort;
  }

  public async handle(command: UpdateProductTagCommand): Promise<void> {
    if (!isUuid(command.id) || !isUuid(command.storeId)) {
      throw new ProductTagNotFoundError();
    }

    if (!isValidProductTagValue(command.value)) {
      throw new ProductInvalidError();
    }

    await this.#productTagPersistenceOutputPort.update(command);
  }
}

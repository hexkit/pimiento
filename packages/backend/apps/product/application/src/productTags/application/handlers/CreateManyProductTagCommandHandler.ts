import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ProductInvalidError } from '../../../products/application/models/ProductInvalidError.js';
import { StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { isValidProductTagValue } from '../../domain/calculations/isValidProductTagValue.js';
import { CreateManyProductTagCommand } from '../models/CreateManyProductTagCommand.js';
import { type CreateProductTagCommand } from '../models/CreateProductTagCommand.js';
import {
  type ProductTagPersistenceOutputPort,
  productTagPersistenceOutputPortIdentifier,
} from '../ports/ProductTagPersistenceOutputPort.js';

@CommandHandler({
  command: CreateManyProductTagCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyProductTagCommandHandler implements CqrsCommandHandler<CreateManyProductTagCommand> {
  readonly #productTagPersistenceOutputPort: ProductTagPersistenceOutputPort;
  readonly #storeReferenceResolver: StoreReferenceResolver;

  constructor(
    @inject(productTagPersistenceOutputPortIdentifier)
    productTagPersistenceOutputPort: ProductTagPersistenceOutputPort,
    @inject(StoreReferenceResolver)
    storeReferenceResolver: StoreReferenceResolver,
  ) {
    this.#productTagPersistenceOutputPort = productTagPersistenceOutputPort;
    this.#storeReferenceResolver = storeReferenceResolver;
  }

  public async handle(command: CreateManyProductTagCommand): Promise<void> {
    if (command.productTags.length === 0) {
      return;
    }

    if (
      !command.productTags.every(
        (productTag: CreateProductTagCommand): boolean =>
          isValidProductTagValue(productTag.value),
      )
    ) {
      throw new ProductInvalidError();
    }

    const productTags: CreateProductTagCommand[] =
      await this.#storeReferenceResolver.resolve(command.productTags);

    await this.#productTagPersistenceOutputPort.createMany(
      new CreateManyProductTagCommand(productTags),
    );
  }
}

import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { countDistinctIds } from '../../../uuid/domain/calculations/countDistinctIds.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type ProductTag } from '../../domain/models/ProductTag.js';
import { DeleteManyProductTagCommand } from '../models/DeleteManyProductTagCommand.js';
import { ProductTagFindQuery } from '../models/ProductTagFindQuery.js';
import { ProductTagNotFoundError } from '../models/ProductTagNotFoundError.js';
import {
  type ProductTagPersistenceOutputPort,
  productTagPersistenceOutputPortIdentifier,
} from '../ports/ProductTagPersistenceOutputPort.js';

@CommandHandler({
  command: DeleteManyProductTagCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyProductTagCommandHandler implements CqrsCommandHandler<DeleteManyProductTagCommand> {
  readonly #productTagPersistenceOutputPort: ProductTagPersistenceOutputPort;

  constructor(
    @inject(productTagPersistenceOutputPortIdentifier)
    productTagPersistenceOutputPort: ProductTagPersistenceOutputPort,
  ) {
    this.#productTagPersistenceOutputPort = productTagPersistenceOutputPort;
  }

  public async handle(command: DeleteManyProductTagCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    await this.#assertProductTagsOfStore(command);

    await this.#productTagPersistenceOutputPort.deleteMany(command);
  }

  async #assertProductTagsOfStore(
    command: DeleteManyProductTagCommand,
  ): Promise<void> {
    if (!isUuid(command.storeId) || !command.ids.every(isUuid)) {
      throw new ProductTagNotFoundError();
    }

    const productTags: ProductTag[] =
      await this.#productTagPersistenceOutputPort.findMany(
        new ProductTagFindQuery({
          filters: {
            ids: command.ids,
            storeIds: [command.storeId],
          },
        }),
      );

    if (productTags.length < countDistinctIds(command.ids)) {
      throw new ProductTagNotFoundError();
    }
  }
}

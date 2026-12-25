import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isUnsetOr } from '../../../fields/domain/calculations/isUnsetOr.js';
import { ProductInvalidError } from '../../../products/application/models/ProductInvalidError.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { areValidProductOptionValues } from '../../domain/calculations/areValidProductOptionValues.js';
import { isValidProductOptionTitle } from '../../domain/calculations/isValidProductOptionTitle.js';
import { ProductOptionNotFoundError } from '../models/ProductOptionNotFoundError.js';
import { type ProductOptionValueToSet } from '../models/ProductOptionValueToSet.js';
import { UpdateProductOptionCommand } from '../models/UpdateProductOptionCommand.js';
import {
  type ProductOptionPersistenceOutputPort,
  productOptionPersistenceOutputPortIdentifier,
} from '../ports/ProductOptionPersistenceOutputPort.js';

@CommandHandler({
  command: UpdateProductOptionCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateProductOptionCommandHandler implements CqrsCommandHandler<UpdateProductOptionCommand> {
  readonly #productOptionPersistenceOutputPort: ProductOptionPersistenceOutputPort;

  constructor(
    @inject(productOptionPersistenceOutputPortIdentifier)
    productOptionPersistenceOutputPort: ProductOptionPersistenceOutputPort,
  ) {
    this.#productOptionPersistenceOutputPort =
      productOptionPersistenceOutputPort;
  }

  public async handle(command: UpdateProductOptionCommand): Promise<void> {
    if (!isUuid(command.id) || !isUuid(command.storeId)) {
      throw new ProductOptionNotFoundError();
    }

    if (!this.#isValid(command)) {
      throw new ProductInvalidError();
    }

    if (!this.#hasOnlyUuids(command.values)) {
      throw new ProductOptionNotFoundError();
    }

    await this.#productOptionPersistenceOutputPort.update(command);
  }

  #hasOnlyUuids(
    values: readonly ProductOptionValueToSet[] | undefined,
  ): boolean {
    return (
      values === undefined ||
      values.every(
        (value: ProductOptionValueToSet): boolean =>
          value.id === undefined || isUuid(value.id),
      )
    );
  }

  #isValid(command: UpdateProductOptionCommand): boolean {
    return (
      isUnsetOr(command.title, isValidProductOptionTitle) &&
      isUnsetOr(
        command.values?.map(
          (value: ProductOptionValueToSet): string => value.value,
        ),
        areValidProductOptionValues,
      )
    );
  }
}

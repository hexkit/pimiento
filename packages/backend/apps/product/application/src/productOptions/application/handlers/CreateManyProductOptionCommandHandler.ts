import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ProductInvalidError } from '../../../products/application/models/ProductInvalidError.js';
import { StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { areValidProductOptionValues } from '../../domain/calculations/areValidProductOptionValues.js';
import { isValidProductOptionTitle } from '../../domain/calculations/isValidProductOptionTitle.js';
import { CreateManyProductOptionCommand } from '../models/CreateManyProductOptionCommand.js';
import { type CreateProductOptionCommand } from '../models/CreateProductOptionCommand.js';
import { type CreateProductOptionValueCommand } from '../models/CreateProductOptionValueCommand.js';
import {
  type ProductOptionPersistenceOutputPort,
  productOptionPersistenceOutputPortIdentifier,
} from '../ports/ProductOptionPersistenceOutputPort.js';

@CommandHandler({
  command: CreateManyProductOptionCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyProductOptionCommandHandler implements CqrsCommandHandler<CreateManyProductOptionCommand> {
  readonly #productOptionPersistenceOutputPort: ProductOptionPersistenceOutputPort;
  readonly #storeReferenceResolver: StoreReferenceResolver;

  constructor(
    @inject(productOptionPersistenceOutputPortIdentifier)
    productOptionPersistenceOutputPort: ProductOptionPersistenceOutputPort,
    @inject(StoreReferenceResolver)
    storeReferenceResolver: StoreReferenceResolver,
  ) {
    this.#productOptionPersistenceOutputPort =
      productOptionPersistenceOutputPort;
    this.#storeReferenceResolver = storeReferenceResolver;
  }

  public async handle(command: CreateManyProductOptionCommand): Promise<void> {
    if (command.productOptions.length === 0) {
      return;
    }

    if (
      !command.productOptions.every(
        (productOption: CreateProductOptionCommand): boolean =>
          this.#isValid(productOption),
      )
    ) {
      throw new ProductInvalidError();
    }

    const productOptions: CreateProductOptionCommand[] =
      await this.#storeReferenceResolver.resolve(command.productOptions);

    await this.#productOptionPersistenceOutputPort.createMany(
      new CreateManyProductOptionCommand(productOptions),
    );
  }

  #isValid(productOption: CreateProductOptionCommand): boolean {
    return (
      isValidProductOptionTitle(productOption.title) &&
      areValidProductOptionValues(
        productOption.values.map(
          (value: CreateProductOptionValueCommand): string => value.value,
        ),
      )
    );
  }
}

import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ShippingProfileReferenceResolver } from '../../../shippingProfileDirectory/application/services/ShippingProfileReferenceResolver.js';
import { StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { areValidProductFields } from '../calculations/areValidProductFields.js';
import { CreateManyProductCommand } from '../models/CreateManyProductCommand.js';
import { type CreateProductCommand } from '../models/CreateProductCommand.js';
import { ProductInvalidError } from '../models/ProductInvalidError.js';
import { type SetProductOptionCommand } from '../models/SetProductOptionCommand.js';
import {
  type ProductEventOutputPort,
  productEventOutputPortIdentifier,
} from '../ports/ProductEventOutputPort.js';
import {
  type ProductPersistenceOutputPort,
  productPersistenceOutputPortIdentifier,
} from '../ports/ProductPersistenceOutputPort.js';
import { ProductRelationService } from '../services/ProductRelationService.js';

@CommandHandler({
  command: CreateManyProductCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyProductCommandHandler implements CqrsCommandHandler<CreateManyProductCommand> {
  readonly #productEventOutputPort: ProductEventOutputPort;
  readonly #productPersistenceOutputPort: ProductPersistenceOutputPort;
  readonly #productRelationService: ProductRelationService;
  readonly #shippingProfileReferenceResolver: ShippingProfileReferenceResolver;
  readonly #storeReferenceResolver: StoreReferenceResolver;

  constructor(
    @inject(productPersistenceOutputPortIdentifier)
    productPersistenceOutputPort: ProductPersistenceOutputPort,
    @inject(ProductRelationService)
    productRelationService: ProductRelationService,
    @inject(ShippingProfileReferenceResolver)
    shippingProfileReferenceResolver: ShippingProfileReferenceResolver,
    @inject(StoreReferenceResolver)
    storeReferenceResolver: StoreReferenceResolver,
    @inject(productEventOutputPortIdentifier)
    productEventOutputPort: ProductEventOutputPort,
  ) {
    this.#productEventOutputPort = productEventOutputPort;
    this.#productPersistenceOutputPort = productPersistenceOutputPort;
    this.#productRelationService = productRelationService;
    this.#shippingProfileReferenceResolver = shippingProfileReferenceResolver;
    this.#storeReferenceResolver = storeReferenceResolver;
  }

  public async handle(command: CreateManyProductCommand): Promise<void> {
    if (command.products.length === 0) {
      return;
    }

    if (!command.products.every(areValidProductFields)) {
      throw new ProductInvalidError();
    }

    await this.#storeReferenceResolver.resolve([{ storeId: command.storeId }]);

    await this.#productRelationService.assertRelationsOfStore({
      categoryIds: command.products.flatMap(
        (product: CreateProductCommand): readonly string[] =>
          product.categoryIds,
      ),
      options: command.products.flatMap(
        (product: CreateProductCommand): readonly SetProductOptionCommand[] =>
          product.options,
      ),
      ownedOptionIds: [],
      storeId: command.storeId,
      tagIds: command.products.flatMap(
        (product: CreateProductCommand): readonly string[] => product.tagIds,
      ),
      typeIds: command.products.flatMap(
        (product: CreateProductCommand): string[] =>
          product.typeId === null ? [] : [product.typeId],
      ),
    });

    await this.#shippingProfileReferenceResolver.resolve(
      command.storeId,
      command.products.flatMap((product: CreateProductCommand): string[] =>
        product.shippingProfileId === null ? [] : [product.shippingProfileId],
      ),
    );

    await this.#productPersistenceOutputPort.createMany(command);

    await this.#productEventOutputPort.publishCreated(
      command.products.map(
        (product: CreateProductCommand): string => product.id,
      ),
    );
  }
}

import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ShippingProfileReferenceResolver } from '../../../shippingProfileDirectory/application/services/ShippingProfileReferenceResolver.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { isValidRelatedIdsUpdate } from '../../domain/calculations/isValidRelatedIdsUpdate.js';
import { type Product } from '../../domain/models/Product.js';
import { type ProductOptionSelection } from '../../domain/models/ProductOptionSelection.js';
import { areValidProductFields } from '../calculations/areValidProductFields.js';
import { ProductFindQuery } from '../models/ProductFindQuery.js';
import { ProductInvalidError } from '../models/ProductInvalidError.js';
import { ProductNotFoundError } from '../models/ProductNotFoundError.js';
import { UpdateProductCommand } from '../models/UpdateProductCommand.js';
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
  command: UpdateProductCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateProductCommandHandler implements CqrsCommandHandler<UpdateProductCommand> {
  readonly #productEventOutputPort: ProductEventOutputPort;
  readonly #productPersistenceOutputPort: ProductPersistenceOutputPort;
  readonly #productRelationService: ProductRelationService;
  readonly #shippingProfileReferenceResolver: ShippingProfileReferenceResolver;

  constructor(
    @inject(productPersistenceOutputPortIdentifier)
    productPersistenceOutputPort: ProductPersistenceOutputPort,
    @inject(ProductRelationService)
    productRelationService: ProductRelationService,
    @inject(ShippingProfileReferenceResolver)
    shippingProfileReferenceResolver: ShippingProfileReferenceResolver,
    @inject(productEventOutputPortIdentifier)
    productEventOutputPort: ProductEventOutputPort,
  ) {
    this.#productEventOutputPort = productEventOutputPort;
    this.#productPersistenceOutputPort = productPersistenceOutputPort;
    this.#productRelationService = productRelationService;
    this.#shippingProfileReferenceResolver = shippingProfileReferenceResolver;
  }

  public async handle(command: UpdateProductCommand): Promise<void> {
    if (!isUuid(command.id) || !isUuid(command.storeId)) {
      throw new ProductNotFoundError();
    }

    if (!areValidProductFields(command) || !this.#areValidRelations(command)) {
      throw new ProductInvalidError();
    }

    const product: Product = await this.#findProduct(command);

    await this.#productRelationService.assertRelationsOfStore({
      categoryIds: command.categoryIds ?? command.categoryIdsToAdd,
      options: command.options ?? [],
      ownedOptionIds: product.options.map(
        (option: ProductOptionSelection): string => option.optionId,
      ),
      storeId: command.storeId,
      tagIds: command.tagIds ?? command.tagIdsToAdd,
      typeIds: this.#toIds(command.typeId),
    });

    await this.#shippingProfileReferenceResolver.resolve(
      command.storeId,
      this.#toIds(command.shippingProfileId),
    );

    await this.#productPersistenceOutputPort.update(command);

    await this.#productEventOutputPort.publishUpdated([product.id]);
  }

  #areValidRelations(command: UpdateProductCommand): boolean {
    return (
      isValidRelatedIdsUpdate({
        ids: command.categoryIds,
        idsToAdd: command.categoryIdsToAdd,
        idsToRemove: command.categoryIdsToRemove,
      }) &&
      isValidRelatedIdsUpdate({
        ids: command.tagIds,
        idsToAdd: command.tagIdsToAdd,
        idsToRemove: command.tagIdsToRemove,
      })
    );
  }

  async #findProduct(command: UpdateProductCommand): Promise<Product> {
    const product: Product | null =
      await this.#productPersistenceOutputPort.findOne(
        new ProductFindQuery({
          filters: { ids: [command.id], storeIds: [command.storeId] },
        }),
      );

    if (product === null) {
      throw new ProductNotFoundError();
    }

    return product;
  }

  #toIds(id: string | null | undefined): string[] {
    return id === null || id === undefined ? [] : [id];
  }
}

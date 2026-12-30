import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import {
  type PriceSetOutputPort,
  priceSetOutputPortIdentifier,
} from '../../../priceSets/application/ports/PriceSetOutputPort.js';
import { ProductInvalidError } from '../../../products/application/models/ProductInvalidError.js';
import {
  type ProductEventOutputPort,
  productEventOutputPortIdentifier,
} from '../../../products/application/ports/ProductEventOutputPort.js';
import { type Product } from '../../../products/domain/models/Product.js';
import { areValidProductVariantFields } from '../../domain/calculations/areValidProductVariantFields.js';
import { type ProductVariant } from '../../domain/models/ProductVariant.js';
import { type ProductVariantOptionValue } from '../../domain/models/ProductVariantOptionValue.js';
import { UpdateProductVariantCommand } from '../models/UpdateProductVariantCommand.js';
import {
  type ProductVariantPersistenceOutputPort,
  productVariantPersistenceOutputPortIdentifier,
} from '../ports/ProductVariantPersistenceOutputPort.js';
import { ProductVariantScopeService } from '../services/ProductVariantScopeService.js';

@CommandHandler({
  command: UpdateProductVariantCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateProductVariantCommandHandler implements CqrsCommandHandler<UpdateProductVariantCommand> {
  readonly #priceSetOutputPort: PriceSetOutputPort;
  readonly #productEventOutputPort: ProductEventOutputPort;
  readonly #productVariantPersistenceOutputPort: ProductVariantPersistenceOutputPort;
  readonly #productVariantScopeService: ProductVariantScopeService;

  constructor(
    @inject(priceSetOutputPortIdentifier)
    priceSetOutputPort: PriceSetOutputPort,
    @inject(productVariantPersistenceOutputPortIdentifier)
    productVariantPersistenceOutputPort: ProductVariantPersistenceOutputPort,
    @inject(ProductVariantScopeService)
    productVariantScopeService: ProductVariantScopeService,
    @inject(productEventOutputPortIdentifier)
    productEventOutputPort: ProductEventOutputPort,
  ) {
    this.#priceSetOutputPort = priceSetOutputPort;
    this.#productEventOutputPort = productEventOutputPort;
    this.#productVariantPersistenceOutputPort =
      productVariantPersistenceOutputPort;
    this.#productVariantScopeService = productVariantScopeService;
  }

  public async handle(command: UpdateProductVariantCommand): Promise<void> {
    if (!areValidProductVariantFields(command)) {
      throw new ProductInvalidError();
    }

    const productVariants: ProductVariant[] =
      await this.#productVariantScopeService.findProductVariantsOfProduct({
        ids: [command.id],
        productId: command.productId,
        storeId: command.storeId,
      });

    const optionValues: ProductVariantOptionValue[] | undefined =
      await this.#resolveOptionValuesAndAssertImages(command);

    try {
      await this.#updatePrices(command, productVariants);
      await this.#updateProductVariant(command, optionValues);
    } finally {
      await this.#productEventOutputPort.publishUpdated([command.productId]);
    }
  }

  async #resolveOptionValuesAndAssertImages(
    command: UpdateProductVariantCommand,
  ): Promise<ProductVariantOptionValue[] | undefined> {
    if (
      command.imageIds === undefined &&
      command.optionValueIds === undefined
    ) {
      return undefined;
    }

    const product: Product =
      await this.#productVariantScopeService.findProductOfStore(
        command.storeId,
        command.productId,
      );

    this.#productVariantScopeService.assertImagesOfProduct(
      product,
      command.imageIds ?? [],
    );

    return command.optionValueIds === undefined
      ? undefined
      : this.#productVariantScopeService.getOptionValuesOfProduct(
          product,
          command.optionValueIds,
        );
  }

  async #updatePrices(
    command: UpdateProductVariantCommand,
    productVariants: readonly ProductVariant[],
  ): Promise<void> {
    if (command.priceSet === undefined) {
      return;
    }

    for (const productVariant of productVariants) {
      await this.#priceSetOutputPort.update({
        id: productVariant.priceSetId,
        prices: command.priceSet.prices,
      });
    }
  }

  async #updateProductVariant(
    command: UpdateProductVariantCommand,
    optionValues: ProductVariantOptionValue[] | undefined,
  ): Promise<void> {
    const {
      optionValueIds: _optionValueIds,
      priceSet: _priceSet,
      ...changes
    }: UpdateProductVariantCommand = command;

    await this.#productVariantPersistenceOutputPort.update({
      ...changes,
      optionValues,
    });
  }
}

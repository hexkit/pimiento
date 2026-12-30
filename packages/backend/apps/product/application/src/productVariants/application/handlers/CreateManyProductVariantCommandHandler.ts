import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type PriceSetToCreate } from '../../../priceSets/application/models/PriceSetToCreate.js';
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
import { type ProductVariantOptionValue } from '../../domain/models/ProductVariantOptionValue.js';
import { CreateManyProductVariantCommand } from '../models/CreateManyProductVariantCommand.js';
import { type CreateProductVariantCommand } from '../models/CreateProductVariantCommand.js';
import { type PricedProductVariant } from '../models/PricedProductVariant.js';
import {
  type ProductVariantPersistenceOutputPort,
  productVariantPersistenceOutputPortIdentifier,
} from '../ports/ProductVariantPersistenceOutputPort.js';
import { ProductVariantScopeService } from '../services/ProductVariantScopeService.js';

@CommandHandler({
  command: CreateManyProductVariantCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyProductVariantCommandHandler implements CqrsCommandHandler<CreateManyProductVariantCommand> {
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

  public async handle(command: CreateManyProductVariantCommand): Promise<void> {
    if (command.productVariants.length === 0) {
      return;
    }

    if (!command.productVariants.every(areValidProductVariantFields)) {
      throw new ProductInvalidError();
    }

    const product: Product =
      await this.#productVariantScopeService.findProductOfStore(
        command.storeId,
        command.productId,
      );

    const optionValues: ProductVariantOptionValue[][] =
      command.productVariants.map(
        (
          productVariant: CreateProductVariantCommand,
        ): ProductVariantOptionValue[] => {
          this.#productVariantScopeService.assertImagesOfProduct(
            product,
            productVariant.imageIds,
          );

          return this.#productVariantScopeService.getOptionValuesOfProduct(
            product,
            productVariant.optionValueIds,
          );
        },
      );

    const priceSetIds: string[] = await this.#priceSetOutputPort.createMany(
      command.productVariants.map(
        (productVariant: CreateProductVariantCommand): PriceSetToCreate =>
          productVariant.priceSet,
      ),
    );

    try {
      await this.#productVariantPersistenceOutputPort.createMany(
        this.#toPricedProductVariants(command, optionValues, priceSetIds),
      );
    } catch (error: unknown) {
      await this.#deletePriceSetsIgnoringFailure(priceSetIds);

      throw error;
    }

    await this.#productEventOutputPort.publishUpdated([product.id]);
  }

  async #deletePriceSetsIgnoringFailure(
    priceSetIds: readonly string[],
  ): Promise<void> {
    try {
      await this.#priceSetOutputPort.deleteMany(priceSetIds);
    } catch {
      return;
    }
  }

  #toPricedProductVariants(
    command: CreateManyProductVariantCommand,
    optionValues: readonly ProductVariantOptionValue[][],
    priceSetIds: readonly string[],
  ): PricedProductVariant[] {
    return command.productVariants.map(
      (
        {
          optionValueIds: _optionValueIds,
          priceSet: _priceSet,
          ...productVariant
        }: CreateProductVariantCommand,
        index: number,
      ): PricedProductVariant => ({
        ...productVariant,
        optionValues: optionValues[index] as ProductVariantOptionValue[],
        priceSetId: priceSetIds[index] as string,
        productId: command.productId,
        storeId: command.storeId,
      }),
    );
  }
}

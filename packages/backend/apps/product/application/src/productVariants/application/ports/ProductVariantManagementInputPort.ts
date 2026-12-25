import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { sortByIds } from '../../../uuid/domain/calculations/sortByIds.js';
import { type ProductVariant } from '../../domain/models/ProductVariant.js';
import { CreateManyProductVariantCommand } from '../models/CreateManyProductVariantCommand.js';
import { type CreateProductVariantCommand } from '../models/CreateProductVariantCommand.js';
import { DeleteManyProductVariantCommand } from '../models/DeleteManyProductVariantCommand.js';
import { ProductVariantFindQuery } from '../models/ProductVariantFindQuery.js';
import { ProductVariantNotFoundError } from '../models/ProductVariantNotFoundError.js';
import { type ProductVariantsToCreate } from '../models/ProductVariantsToCreate.js';
import { type ProductVariantToCreate } from '../models/ProductVariantToCreate.js';
import { type ProductVariantToUpdate } from '../models/ProductVariantToUpdate.js';
import { UpdateProductVariantCommand } from '../models/UpdateProductVariantCommand.js';

@injectable()
export class ProductVariantManagementInputPort {
  readonly #commandBus: CommandBus;
  readonly #queryBus: QueryBus;
  readonly #uuidV4Generator: UuidV4Generator;

  constructor(
    @inject(commandBusIdentifier)
    commandBus: CommandBus,
    @inject(queryBusIdentifier)
    queryBus: QueryBus,
    @inject(UuidV4Generator)
    uuidV4Generator: UuidV4Generator,
  ) {
    this.#commandBus = commandBus;
    this.#queryBus = queryBus;
    this.#uuidV4Generator = uuidV4Generator;
  }

  public async createMany({
    productId,
    productVariants,
    storeId,
  }: ProductVariantsToCreate): Promise<ProductVariant[]> {
    const command: CreateManyProductVariantCommand =
      new CreateManyProductVariantCommand({
        productId,
        productVariants: productVariants.map(
          (
            productVariant: ProductVariantToCreate,
          ): CreateProductVariantCommand => ({
            ...productVariant,
            id: this.#uuidV4Generator.generate(),
          }),
        ),
        storeId,
      });

    await this.#commandBus.send(command);

    const ids: string[] = command.productVariants.map(
      (productVariant: CreateProductVariantCommand): string =>
        productVariant.id,
    );

    return sortByIds(
      await this.findMany({ filters: { ids }, pagination: undefined }),
      ids,
    );
  }

  public async deleteMany(
    properties: DeleteManyProductVariantCommand,
  ): Promise<void> {
    await this.#commandBus.send(
      new DeleteManyProductVariantCommand(properties),
    );
  }

  public async findMany(
    properties: ProductVariantFindQuery,
  ): Promise<ProductVariant[]> {
    return this.#queryBus.send<ProductVariant[]>(
      new ProductVariantFindQuery(properties),
    );
  }

  public async findOne(
    properties: ProductVariantFindQuery,
  ): Promise<ProductVariant | null> {
    const [productVariant]: ProductVariant[] = await this.findMany(properties);

    return productVariant ?? null;
  }

  public async update(
    productVariant: ProductVariantToUpdate,
  ): Promise<ProductVariant> {
    await this.#commandBus.send(
      new UpdateProductVariantCommand(productVariant),
    );

    const updatedProductVariant: ProductVariant | null = await this.findOne({
      filters: {
        ids: [productVariant.id],
        productIds: [productVariant.productId],
        storeIds: [productVariant.storeId],
      },
      pagination: undefined,
    });

    if (updatedProductVariant === null) {
      throw new ProductVariantNotFoundError();
    }

    return updatedProductVariant;
  }
}

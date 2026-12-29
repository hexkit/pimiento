import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { buildHandle } from '../../../fields/domain/calculations/buildHandle.js';
import { type CreateProductOptionValueCommand } from '../../../productOptions/application/models/CreateProductOptionValueCommand.js';
import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { sortByIds } from '../../../uuid/domain/calculations/sortByIds.js';
import { type ClassifiedProduct } from '../../domain/models/ClassifiedProduct.js';
import { CreateManyProductCommand } from '../models/CreateManyProductCommand.js';
import { type CreateProductCommand } from '../models/CreateProductCommand.js';
import { type CreateProductImageCommand } from '../models/CreateProductImageCommand.js';
import { DeleteManyProductCommand } from '../models/DeleteManyProductCommand.js';
import { ProductFindQuery } from '../models/ProductFindQuery.js';
import { ProductNotFoundError } from '../models/ProductNotFoundError.js';
import { type ProductOptionToSet } from '../models/ProductOptionToSet.js';
import { type ProductsToCreate } from '../models/ProductsToCreate.js';
import { type ProductToCreate } from '../models/ProductToCreate.js';
import { type ProductToUpdate } from '../models/ProductToUpdate.js';
import { type SetProductOptionCommand } from '../models/SetProductOptionCommand.js';
import { UpdateProductCommand } from '../models/UpdateProductCommand.js';

@injectable()
export class ProductManagementInputPort {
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
    products,
    storeId,
  }: ProductsToCreate): Promise<ClassifiedProduct[]> {
    const command: CreateManyProductCommand = new CreateManyProductCommand({
      products: products.map((product: ProductToCreate): CreateProductCommand =>
        this.#toCreateProductCommand(product),
      ),
      storeId,
    });

    await this.#commandBus.send(command);

    const ids: string[] = command.products.map(
      (product: CreateProductCommand): string => product.id,
    );

    return sortByIds(
      await this.findMany({ filters: { ids }, pagination: undefined }),
      ids,
    );
  }

  public async deleteMany(properties: DeleteManyProductCommand): Promise<void> {
    await this.#commandBus.send(new DeleteManyProductCommand(properties));
  }

  public async findMany(
    properties: ProductFindQuery,
  ): Promise<ClassifiedProduct[]> {
    return this.#queryBus.send<ClassifiedProduct[]>(
      new ProductFindQuery(properties),
    );
  }

  public async findOne(
    properties: ProductFindQuery,
  ): Promise<ClassifiedProduct | null> {
    const [product]: ClassifiedProduct[] = await this.findMany(properties);

    return product ?? null;
  }

  public async update({
    imageUrls,
    options,
    ...product
  }: ProductToUpdate): Promise<ClassifiedProduct> {
    await this.#commandBus.send(
      new UpdateProductCommand({
        ...product,
        images:
          imageUrls === undefined
            ? undefined
            : this.#toImageCommands(imageUrls),
        options:
          options === undefined ? undefined : this.#toOptionCommands(options),
      }),
    );

    const updatedProduct: ClassifiedProduct | null = await this.findOne({
      filters: { ids: [product.id], storeIds: [product.storeId] },
      pagination: undefined,
    });

    if (updatedProduct === null) {
      throw new ProductNotFoundError();
    }

    return updatedProduct;
  }

  #toCreateProductCommand({
    handle,
    imageUrls,
    options,
    ...product
  }: ProductToCreate): CreateProductCommand {
    return {
      ...product,
      handle: handle ?? buildHandle(product.title),
      id: this.#uuidV4Generator.generate(),
      images: this.#toImageCommands(imageUrls),
      options: this.#toOptionCommands(options),
    };
  }

  #toImageCommands(imageUrls: readonly string[]): CreateProductImageCommand[] {
    return imageUrls.map((url: string): CreateProductImageCommand => ({
      id: this.#uuidV4Generator.generate(),
      url,
    }));
  }

  #toOptionCommands(
    options: readonly ProductOptionToSet[],
  ): SetProductOptionCommand[] {
    return options.map((option: ProductOptionToSet): SetProductOptionCommand =>
      option.kind === 'existing'
        ? option
        : {
            id: this.#uuidV4Generator.generate(),
            kind: 'exclusive',
            title: option.title,
            values: option.values.map(
              (value: string): CreateProductOptionValueCommand => ({
                id: this.#uuidV4Generator.generate(),
                value,
              }),
            ),
          },
    );
  }
}

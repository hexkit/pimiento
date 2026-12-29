import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { buildHandle } from '../../../fields/domain/calculations/buildHandle.js';
import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { sortByIds } from '../../../uuid/domain/calculations/sortByIds.js';
import { type ClassifiedProductCategory } from '../../domain/models/ClassifiedProductCategory.js';
import { CreateManyProductCategoryCommand } from '../models/CreateManyProductCategoryCommand.js';
import { type CreateProductCategoryCommand } from '../models/CreateProductCategoryCommand.js';
import { DeleteManyProductCategoryCommand } from '../models/DeleteManyProductCategoryCommand.js';
import { ProductCategoryFindQuery } from '../models/ProductCategoryFindQuery.js';
import { ProductCategoryNotFoundError } from '../models/ProductCategoryNotFoundError.js';
import { type ProductCategoryToCreate } from '../models/ProductCategoryToCreate.js';
import { type ProductCategoryToUpdate } from '../models/ProductCategoryToUpdate.js';
import { UpdateProductCategoryCommand } from '../models/UpdateProductCategoryCommand.js';

@injectable()
export class ProductCategoryManagementInputPort {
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

  public async createMany(
    productCategories: readonly ProductCategoryToCreate[],
  ): Promise<ClassifiedProductCategory[]> {
    const command: CreateManyProductCategoryCommand =
      new CreateManyProductCategoryCommand(
        productCategories.map(
          (
            productCategory: ProductCategoryToCreate,
          ): CreateProductCategoryCommand => ({
            description: productCategory.description ?? '',
            handle: productCategory.handle ?? buildHandle(productCategory.name),
            id: this.#uuidV4Generator.generate(),
            isActive: productCategory.isActive,
            isInternal: productCategory.isInternal,
            name: productCategory.name,
            parentCategoryId: productCategory.parentCategoryId ?? null,
            rank: productCategory.rank ?? 0,
            storeId: productCategory.storeId,
            taxClassId: productCategory.taxClassId ?? null,
          }),
        ),
      );

    await this.#commandBus.send(command);

    const ids: string[] = command.productCategories.map(
      (productCategory: CreateProductCategoryCommand): string =>
        productCategory.id,
    );

    return sortByIds(
      await this.findMany({ filters: { ids }, pagination: undefined }),
      ids,
    );
  }

  public async deleteMany(
    properties: DeleteManyProductCategoryCommand,
  ): Promise<void> {
    await this.#commandBus.send(
      new DeleteManyProductCategoryCommand(properties),
    );
  }

  public async findMany(
    properties: ProductCategoryFindQuery,
  ): Promise<ClassifiedProductCategory[]> {
    return this.#queryBus.send<ClassifiedProductCategory[]>(
      new ProductCategoryFindQuery(properties),
    );
  }

  public async findOne(
    properties: ProductCategoryFindQuery,
  ): Promise<ClassifiedProductCategory | null> {
    const [productCategory]: ClassifiedProductCategory[] =
      await this.findMany(properties);

    return productCategory ?? null;
  }

  public async update(
    productCategory: ProductCategoryToUpdate,
  ): Promise<ClassifiedProductCategory> {
    await this.#commandBus.send(
      new UpdateProductCategoryCommand(productCategory),
    );

    const updatedProductCategory: ClassifiedProductCategory | null =
      await this.findOne({
        filters: {
          ids: [productCategory.id],
          storeIds: [productCategory.storeId],
        },
        pagination: undefined,
      });

    if (updatedProductCategory === null) {
      throw new ProductCategoryNotFoundError();
    }

    return updatedProductCategory;
  }
}

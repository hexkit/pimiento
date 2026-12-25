import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { sortByIds } from '../../../uuid/domain/calculations/sortByIds.js';
import { type ProductType } from '../../domain/models/ProductType.js';
import { CreateManyProductTypeCommand } from '../models/CreateManyProductTypeCommand.js';
import { type CreateProductTypeCommand } from '../models/CreateProductTypeCommand.js';
import { DeleteManyProductTypeCommand } from '../models/DeleteManyProductTypeCommand.js';
import { ProductTypeFindQuery } from '../models/ProductTypeFindQuery.js';
import { ProductTypeNotFoundError } from '../models/ProductTypeNotFoundError.js';
import { type ProductTypeToCreate } from '../models/ProductTypeToCreate.js';
import { type ProductTypeToUpdate } from '../models/ProductTypeToUpdate.js';
import { UpdateProductTypeCommand } from '../models/UpdateProductTypeCommand.js';

@injectable()
export class ProductTypeManagementInputPort {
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
    productTypes: readonly ProductTypeToCreate[],
  ): Promise<ProductType[]> {
    const command: CreateManyProductTypeCommand =
      new CreateManyProductTypeCommand(
        productTypes.map(
          (productType: ProductTypeToCreate): CreateProductTypeCommand => ({
            id: this.#uuidV4Generator.generate(),
            storeId: productType.storeId,
            value: productType.value,
          }),
        ),
      );

    await this.#commandBus.send(command);

    const ids: string[] = command.productTypes.map(
      (productType: CreateProductTypeCommand): string => productType.id,
    );

    return sortByIds(
      await this.findMany({ filters: { ids }, pagination: undefined }),
      ids,
    );
  }

  public async deleteMany(
    properties: DeleteManyProductTypeCommand,
  ): Promise<void> {
    await this.#commandBus.send(new DeleteManyProductTypeCommand(properties));
  }

  public async findMany(
    properties: ProductTypeFindQuery,
  ): Promise<ProductType[]> {
    return this.#queryBus.send<ProductType[]>(
      new ProductTypeFindQuery(properties),
    );
  }

  public async findOne(
    properties: ProductTypeFindQuery,
  ): Promise<ProductType | null> {
    const [productType]: ProductType[] = await this.findMany(properties);

    return productType ?? null;
  }

  public async update(productType: ProductTypeToUpdate): Promise<ProductType> {
    await this.#commandBus.send(new UpdateProductTypeCommand(productType));

    const updatedProductType: ProductType | null = await this.findOne({
      filters: {
        ids: [productType.id],
        storeIds: [productType.storeId],
      },
      pagination: undefined,
    });

    if (updatedProductType === null) {
      throw new ProductTypeNotFoundError();
    }

    return updatedProductType;
  }
}

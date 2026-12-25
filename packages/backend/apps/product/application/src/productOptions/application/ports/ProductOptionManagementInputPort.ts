import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { sortByIds } from '../../../uuid/domain/calculations/sortByIds.js';
import { type ProductOption } from '../../domain/models/ProductOption.js';
import { CreateManyProductOptionCommand } from '../models/CreateManyProductOptionCommand.js';
import { type CreateProductOptionCommand } from '../models/CreateProductOptionCommand.js';
import { type CreateProductOptionValueCommand } from '../models/CreateProductOptionValueCommand.js';
import { DeleteManyProductOptionCommand } from '../models/DeleteManyProductOptionCommand.js';
import { ProductOptionFindQuery } from '../models/ProductOptionFindQuery.js';
import { ProductOptionNotFoundError } from '../models/ProductOptionNotFoundError.js';
import { type ProductOptionToCreate } from '../models/ProductOptionToCreate.js';
import { type ProductOptionToUpdate } from '../models/ProductOptionToUpdate.js';
import { UpdateProductOptionCommand } from '../models/UpdateProductOptionCommand.js';

@injectable()
export class ProductOptionManagementInputPort {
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
    productOptions: readonly ProductOptionToCreate[],
  ): Promise<ProductOption[]> {
    const command: CreateManyProductOptionCommand =
      new CreateManyProductOptionCommand(
        productOptions.map(
          (
            productOption: ProductOptionToCreate,
          ): CreateProductOptionCommand => ({
            id: this.#uuidV4Generator.generate(),
            storeId: productOption.storeId,
            title: productOption.title,
            values: productOption.values.map(
              (value: string): CreateProductOptionValueCommand => ({
                id: this.#uuidV4Generator.generate(),
                value,
              }),
            ),
          }),
        ),
      );

    await this.#commandBus.send(command);

    const ids: string[] = command.productOptions.map(
      (productOption: CreateProductOptionCommand): string => productOption.id,
    );

    return sortByIds(
      await this.findMany({ filters: { ids }, pagination: undefined }),
      ids,
    );
  }

  public async deleteMany(
    properties: DeleteManyProductOptionCommand,
  ): Promise<void> {
    await this.#commandBus.send(new DeleteManyProductOptionCommand(properties));
  }

  public async findMany(
    properties: ProductOptionFindQuery,
  ): Promise<ProductOption[]> {
    return this.#queryBus.send<ProductOption[]>(
      new ProductOptionFindQuery(properties),
    );
  }

  public async findOne(
    properties: ProductOptionFindQuery,
  ): Promise<ProductOption | null> {
    const [productOption]: ProductOption[] = await this.findMany(properties);

    return productOption ?? null;
  }

  public async update(
    productOption: ProductOptionToUpdate,
  ): Promise<ProductOption> {
    await this.#commandBus.send(new UpdateProductOptionCommand(productOption));

    const updatedProductOption: ProductOption | null = await this.findOne({
      filters: {
        ids: [productOption.id],
        storeIds: [productOption.storeId],
      },
      pagination: undefined,
    });

    if (updatedProductOption === null) {
      throw new ProductOptionNotFoundError();
    }

    return updatedProductOption;
  }
}

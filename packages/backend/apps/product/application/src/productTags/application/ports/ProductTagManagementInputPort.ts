import 'reflect-metadata';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { sortByIds } from '../../../uuid/domain/calculations/sortByIds.js';
import { type ProductTag } from '../../domain/models/ProductTag.js';
import { CreateManyProductTagCommand } from '../models/CreateManyProductTagCommand.js';
import { type CreateProductTagCommand } from '../models/CreateProductTagCommand.js';
import { DeleteManyProductTagCommand } from '../models/DeleteManyProductTagCommand.js';
import { ProductTagFindQuery } from '../models/ProductTagFindQuery.js';
import { ProductTagNotFoundError } from '../models/ProductTagNotFoundError.js';
import { type ProductTagToCreate } from '../models/ProductTagToCreate.js';
import { type ProductTagToUpdate } from '../models/ProductTagToUpdate.js';
import { UpdateProductTagCommand } from '../models/UpdateProductTagCommand.js';

@injectable()
export class ProductTagManagementInputPort {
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
    productTags: readonly ProductTagToCreate[],
  ): Promise<ProductTag[]> {
    const command: CreateManyProductTagCommand =
      new CreateManyProductTagCommand(
        productTags.map(
          (productTag: ProductTagToCreate): CreateProductTagCommand => ({
            id: this.#uuidV4Generator.generate(),
            storeId: productTag.storeId,
            value: productTag.value.trim(),
          }),
        ),
      );

    await this.#commandBus.send(command);

    const ids: string[] = command.productTags.map(
      (productTag: CreateProductTagCommand): string => productTag.id,
    );

    return sortByIds(
      await this.findMany({ filters: { ids }, pagination: undefined }),
      ids,
    );
  }

  public async deleteMany(
    properties: DeleteManyProductTagCommand,
  ): Promise<void> {
    await this.#commandBus.send(new DeleteManyProductTagCommand(properties));
  }

  public async findMany(
    properties: ProductTagFindQuery,
  ): Promise<ProductTag[]> {
    return this.#queryBus.send<ProductTag[]>(
      new ProductTagFindQuery(properties),
    );
  }

  public async findOne(
    properties: ProductTagFindQuery,
  ): Promise<ProductTag | null> {
    const [productTag]: ProductTag[] = await this.findMany(properties);

    return productTag ?? null;
  }

  public async update(productTag: ProductTagToUpdate): Promise<ProductTag> {
    await this.#commandBus.send(
      new UpdateProductTagCommand({
        ...productTag,
        value: productTag.value.trim(),
      }),
    );

    const updatedProductTag: ProductTag | null = await this.findOne({
      filters: {
        ids: [productTag.id],
        storeIds: [productTag.storeId],
      },
      pagination: undefined,
    });

    if (updatedProductTag === null) {
      throw new ProductTagNotFoundError();
    }

    return updatedProductTag;
  }
}

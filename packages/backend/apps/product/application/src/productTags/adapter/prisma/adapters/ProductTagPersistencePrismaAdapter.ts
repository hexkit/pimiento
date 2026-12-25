import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type ProductTag as PrismaProductTag,
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { buildPageArgs } from '../../../../prisma/adapter/calculations/buildPageArgs.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { type CreateManyProductTagCommand } from '../../../application/models/CreateManyProductTagCommand.js';
import { type CreateProductTagCommand } from '../../../application/models/CreateProductTagCommand.js';
import { type DeleteManyProductTagCommand } from '../../../application/models/DeleteManyProductTagCommand.js';
import { type ProductTagFindQuery } from '../../../application/models/ProductTagFindQuery.js';
import { ProductTagNotFoundError } from '../../../application/models/ProductTagNotFoundError.js';
import { ProductTagPersistenceUnavailableError } from '../../../application/models/ProductTagPersistenceUnavailableError.js';
import { ProductTagValueAlreadyUsedError } from '../../../application/models/ProductTagValueAlreadyUsedError.js';
import { type UpdateProductTagCommand } from '../../../application/models/UpdateProductTagCommand.js';
import { type ProductTagPersistenceOutputPort } from '../../../application/ports/ProductTagPersistenceOutputPort.js';
import { type ProductTag } from '../../../domain/models/ProductTag.js';
import { ProductTagWhereInputFromFindFiltersBuilder } from '../builders/ProductTagWhereInputFromFindFiltersBuilder.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';
const NOT_FOUND_ERROR_CODE: string = 'P2025';
const UNIQUE_ERROR_CODE: string = 'P2002';

@injectable()
export class ProductTagPersistencePrismaAdapter implements ProductTagPersistenceOutputPort {
  readonly #productTagWhereInputBuilder: ProductTagWhereInputFromFindFiltersBuilder =
    new ProductTagWhereInputFromFindFiltersBuilder();
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(command: CreateManyProductTagCommand): Promise<void> {
    if (command.productTags.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.productTag.createMany({
        data: command.productTags.map(
          (
            productTag: CreateProductTagCommand,
          ): Prisma.ProductTagCreateManyInput => ({
            id: productTag.id,
            store_id: productTag.storeId,
            value: productTag.value,
          }),
        ),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async deleteMany(command: DeleteManyProductTagCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.productTag.deleteMany({
        where: this.#productTagWhereInputBuilder.build({
          ids: command.ids,
          storeIds: [command.storeId],
        }),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async findMany(query: ProductTagFindQuery): Promise<ProductTag[]> {
    let productTags: PrismaProductTag[];

    try {
      productTags = await this.#prismaClient.productTag.findMany({
        ...buildPageArgs(query.pagination),
        orderBy: [{ value: 'asc' }, { id: 'asc' }],
        where: this.#productTagWhereInputBuilder.build(query.filters),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return productTags.map((productTag: PrismaProductTag): ProductTag =>
      this.#toProductTag(productTag),
    );
  }

  public async findOne(query: ProductTagFindQuery): Promise<ProductTag | null> {
    const [productTag]: ProductTag[] = await this.findMany(query);

    return productTag ?? null;
  }

  public async update(command: UpdateProductTagCommand): Promise<void> {
    try {
      await this.#prismaClient.productTag.update({
        data: {
          value: command.value,
        },
        where: {
          id: command.id,
          store_id: command.storeId,
        },
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  #toProductTag(productTag: PrismaProductTag): ProductTag {
    return {
      createdAt: productTag.created_at,
      id: productTag.id,
      storeId: productTag.store_id,
      updatedAt: productTag.updated_at,
      value: productTag.value,
    };
  }

  #toPersistenceError(error: unknown): unknown {
    if (isPrismaUnavailableError(error)) {
      return new ProductTagPersistenceUnavailableError(error);
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === FOREIGN_KEY_ERROR_CODE) {
        return new StoreNotFoundError(error);
      }

      if (error.code === NOT_FOUND_ERROR_CODE) {
        return new ProductTagNotFoundError(error);
      }

      if (error.code === UNIQUE_ERROR_CODE) {
        return new ProductTagValueAlreadyUsedError(error);
      }
    }

    return error;
  }
}

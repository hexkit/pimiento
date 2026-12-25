import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type ProductType as PrismaProductType,
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { buildPageArgs } from '../../../../prisma/adapter/calculations/buildPageArgs.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { type CreateManyProductTypeCommand } from '../../../application/models/CreateManyProductTypeCommand.js';
import { type CreateProductTypeCommand } from '../../../application/models/CreateProductTypeCommand.js';
import { type DeleteManyProductTypeCommand } from '../../../application/models/DeleteManyProductTypeCommand.js';
import { type ProductTypeFindQuery } from '../../../application/models/ProductTypeFindQuery.js';
import { ProductTypeNotFoundError } from '../../../application/models/ProductTypeNotFoundError.js';
import { ProductTypePersistenceUnavailableError } from '../../../application/models/ProductTypePersistenceUnavailableError.js';
import { ProductTypeValueAlreadyUsedError } from '../../../application/models/ProductTypeValueAlreadyUsedError.js';
import { type UpdateProductTypeCommand } from '../../../application/models/UpdateProductTypeCommand.js';
import { type ProductTypePersistenceOutputPort } from '../../../application/ports/ProductTypePersistenceOutputPort.js';
import { type ProductType } from '../../../domain/models/ProductType.js';
import { ProductTypeWhereInputFromFindFiltersBuilder } from '../builders/ProductTypeWhereInputFromFindFiltersBuilder.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';
const NOT_FOUND_ERROR_CODE: string = 'P2025';
const UNIQUE_ERROR_CODE: string = 'P2002';

@injectable()
export class ProductTypePersistencePrismaAdapter implements ProductTypePersistenceOutputPort {
  readonly #productTypeWhereInputBuilder: ProductTypeWhereInputFromFindFiltersBuilder =
    new ProductTypeWhereInputFromFindFiltersBuilder();
  readonly #prismaClient: PrismaClient;

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(
    command: CreateManyProductTypeCommand,
  ): Promise<void> {
    if (command.productTypes.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.productType.createMany({
        data: command.productTypes.map(
          (
            productType: CreateProductTypeCommand,
          ): Prisma.ProductTypeCreateManyInput => ({
            id: productType.id,
            store_id: productType.storeId,
            value: productType.value,
          }),
        ),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async deleteMany(
    command: DeleteManyProductTypeCommand,
  ): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.productType.deleteMany({
        where: this.#productTypeWhereInputBuilder.build({
          ids: command.ids,
          storeIds: [command.storeId],
        }),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async findMany(query: ProductTypeFindQuery): Promise<ProductType[]> {
    let productTypes: PrismaProductType[];

    try {
      productTypes = await this.#prismaClient.productType.findMany({
        ...buildPageArgs(query.pagination),
        orderBy: [{ value: 'asc' }, { id: 'asc' }],
        where: this.#productTypeWhereInputBuilder.build(query.filters),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return productTypes.map((productType: PrismaProductType): ProductType =>
      this.#toProductType(productType),
    );
  }

  public async findOne(
    query: ProductTypeFindQuery,
  ): Promise<ProductType | null> {
    const [productType]: ProductType[] = await this.findMany(query);

    return productType ?? null;
  }

  public async update(command: UpdateProductTypeCommand): Promise<void> {
    try {
      await this.#prismaClient.productType.update({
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

  #toProductType(productType: PrismaProductType): ProductType {
    return {
      createdAt: productType.created_at,
      id: productType.id,
      storeId: productType.store_id,
      updatedAt: productType.updated_at,
      value: productType.value,
    };
  }

  #toPersistenceError(error: unknown): unknown {
    if (isPrismaUnavailableError(error)) {
      return new ProductTypePersistenceUnavailableError(error);
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === FOREIGN_KEY_ERROR_CODE) {
        return new StoreNotFoundError(error);
      }

      if (error.code === NOT_FOUND_ERROR_CODE) {
        return new ProductTypeNotFoundError(error);
      }

      if (error.code === UNIQUE_ERROR_CODE) {
        return new ProductTypeValueAlreadyUsedError(error);
      }
    }

    return error;
  }
}

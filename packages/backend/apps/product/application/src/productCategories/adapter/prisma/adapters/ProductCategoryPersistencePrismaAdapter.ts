import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  type ProductCategory as PrismaProductCategory,
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { buildPageArgs } from '../../../../prisma/adapter/calculations/buildPageArgs.js';
import { getViolatedConstraint } from '../../../../prisma/adapter/calculations/getViolatedConstraint.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { TaxClassNotFoundError } from '../../../../taxClassEntityRefs/application/models/TaxClassNotFoundError.js';
import { type CreateManyProductCategoryCommand } from '../../../application/models/CreateManyProductCategoryCommand.js';
import { type CreateProductCategoryCommand } from '../../../application/models/CreateProductCategoryCommand.js';
import { type DeleteManyProductCategoryCommand } from '../../../application/models/DeleteManyProductCategoryCommand.js';
import { type ProductCategoryFindQuery } from '../../../application/models/ProductCategoryFindQuery.js';
import { ProductCategoryHandleAlreadyUsedError } from '../../../application/models/ProductCategoryHandleAlreadyUsedError.js';
import { ProductCategoryHasChildrenError } from '../../../application/models/ProductCategoryHasChildrenError.js';
import { ProductCategoryNotFoundError } from '../../../application/models/ProductCategoryNotFoundError.js';
import { ProductCategoryParentInvalidError } from '../../../application/models/ProductCategoryParentInvalidError.js';
import { ProductCategoryPersistenceUnavailableError } from '../../../application/models/ProductCategoryPersistenceUnavailableError.js';
import { type UpdateProductCategoryCommand } from '../../../application/models/UpdateProductCategoryCommand.js';
import { type ProductCategoryPersistenceOutputPort } from '../../../application/ports/ProductCategoryPersistenceOutputPort.js';
import { buildMpath } from '../../../domain/calculations/buildMpath.js';
import { isInMpath } from '../../../domain/calculations/isInMpath.js';
import { type ProductCategory } from '../../../domain/models/ProductCategory.js';
import { ProductCategoryWhereInputFromFindFiltersBuilder } from '../builders/ProductCategoryWhereInputFromFindFiltersBuilder.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';
const NOT_FOUND_ERROR_CODE: string = 'P2025';
const STORE_FOREIGN_KEY_CONSTRAINT: string = 'ProductCategory_store_id_fkey';
const TAX_CLASS_FOREIGN_KEY_CONSTRAINT: string =
  'ProductCategory_tax_class_id_fkey';
const TREE_LOCK_KEY_PREFIX: string = 'product-category-tree:';
const UNIQUE_ERROR_CODE: string = 'P2002';

@injectable()
export class ProductCategoryPersistencePrismaAdapter implements ProductCategoryPersistenceOutputPort {
  readonly #prismaClient: PrismaClient;
  readonly #productCategoryWhereInputBuilder: ProductCategoryWhereInputFromFindFiltersBuilder =
    new ProductCategoryWhereInputFromFindFiltersBuilder();

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(
    command: CreateManyProductCategoryCommand,
  ): Promise<void> {
    if (command.productCategories.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.$transaction(
        async (transactionClient: Prisma.TransactionClient): Promise<void> => {
          await this.#lockTrees(
            transactionClient,
            command.productCategories.map(
              (productCategory: CreateProductCategoryCommand): string =>
                productCategory.storeId,
            ),
          );

          const rows: Prisma.ProductCategoryCreateManyInput[] = [];

          for (const productCategory of command.productCategories) {
            rows.push(await this.#buildRow(transactionClient, productCategory));
          }

          await transactionClient.productCategory.createMany({ data: rows });
        },
      );
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async deleteMany(
    command: DeleteManyProductCategoryCommand,
  ): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.productCategory.deleteMany({
        where: this.#productCategoryWhereInputBuilder.build({
          ids: command.ids,
          storeIds: [command.storeId],
        }),
      });
    } catch (error: unknown) {
      throw this.#isForeignKeyError(error)
        ? new ProductCategoryHasChildrenError(error)
        : this.#toPersistenceError(error);
    }
  }

  public async findMany(
    query: ProductCategoryFindQuery,
  ): Promise<ProductCategory[]> {
    let productCategories: PrismaProductCategory[];

    try {
      productCategories = await this.#prismaClient.productCategory.findMany({
        ...buildPageArgs(query.pagination),
        orderBy: [{ rank: 'asc' }, { name: 'asc' }, { id: 'asc' }],
        where: this.#productCategoryWhereInputBuilder.build(query.filters),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return productCategories.map(
      (productCategory: PrismaProductCategory): ProductCategory =>
        this.#toProductCategory(productCategory),
    );
  }

  public async findOne(
    query: ProductCategoryFindQuery,
  ): Promise<ProductCategory | null> {
    const [productCategory]: ProductCategory[] = await this.findMany(query);

    return productCategory ?? null;
  }

  public async update(command: UpdateProductCategoryCommand): Promise<void> {
    try {
      await this.#prismaClient.$transaction(
        async (transactionClient: Prisma.TransactionClient): Promise<void> => {
          if (command.parentCategoryId !== undefined) {
            await this.#lockTrees(transactionClient, [command.storeId]);
            await this.#move(
              transactionClient,
              command,
              command.parentCategoryId,
            );
          }

          await transactionClient.productCategory.update({
            data: {
              ...(command.description === undefined
                ? {}
                : { description: command.description }),
              ...(command.handle === undefined
                ? {}
                : { handle: command.handle }),
              ...(command.isActive === undefined
                ? {}
                : { is_active: command.isActive }),
              ...(command.isInternal === undefined
                ? {}
                : { is_internal: command.isInternal }),
              ...(command.name === undefined ? {} : { name: command.name }),
              ...(command.rank === undefined ? {} : { rank: command.rank }),
              ...(command.taxClassId === undefined
                ? {}
                : { tax_class_id: command.taxClassId }),
              updated_at: new Date(),
            },
            where: { id: command.id, store_id: command.storeId },
          });
        },
      );
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  async #buildRow(
    transactionClient: Prisma.TransactionClient,
    productCategory: CreateProductCategoryCommand,
  ): Promise<Prisma.ProductCategoryCreateManyInput> {
    return {
      description: productCategory.description,
      handle: productCategory.handle,
      id: productCategory.id,
      is_active: productCategory.isActive,
      is_internal: productCategory.isInternal,
      mpath: buildMpath(
        await this.#findParentMpath(
          transactionClient,
          productCategory.storeId,
          productCategory.parentCategoryId,
        ),
        productCategory.id,
      ),
      name: productCategory.name,
      parent_category_id: productCategory.parentCategoryId,
      rank: productCategory.rank,
      store_id: productCategory.storeId,
      tax_class_id: productCategory.taxClassId,
    };
  }

  async #findParentMpath(
    transactionClient: Prisma.TransactionClient,
    storeId: string,
    parentCategoryId: string | null,
  ): Promise<string | undefined> {
    if (parentCategoryId === null) {
      return undefined;
    }

    const parentCategory: PrismaProductCategory =
      await transactionClient.productCategory.findUniqueOrThrow({
        where: { id: parentCategoryId, store_id: storeId },
      });

    return parentCategory.mpath;
  }

  #isForeignKeyError(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === FOREIGN_KEY_ERROR_CODE
    );
  }

  // Two moves in the same tree at the same time could each make the other's category its ancestor.
  async #lockTrees(
    transactionClient: Prisma.TransactionClient,
    storeIds: readonly string[],
  ): Promise<void> {
    const sortedStoreIds: string[] = [
      ...new Set(
        storeIds.map((storeId: string): string => storeId.toLowerCase()),
      ),
    ].sort();

    for (const storeId of sortedStoreIds) {
      await transactionClient.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${TREE_LOCK_KEY_PREFIX + storeId}, 0))`;
    }
  }

  async #move(
    transactionClient: Prisma.TransactionClient,
    command: UpdateProductCategoryCommand,
    parentCategoryId: string | null,
  ): Promise<void> {
    const { mpath: currentMpath }: PrismaProductCategory =
      await transactionClient.productCategory.findUniqueOrThrow({
        where: { id: command.id, store_id: command.storeId },
      });
    const parentMpath: string | undefined = await this.#findParentMpath(
      transactionClient,
      command.storeId,
      parentCategoryId,
    );

    if (parentMpath !== undefined && isInMpath(parentMpath, command.id)) {
      throw new ProductCategoryParentInvalidError();
    }

    const mpath: string = buildMpath(parentMpath, command.id);

    await transactionClient.productCategory.update({
      data: { mpath, parent_category_id: parentCategoryId },
      where: { id: command.id },
    });

    await transactionClient.$executeRaw`UPDATE "ProductCategory" SET "mpath" = ${mpath} || substr("mpath", length(${currentMpath}) + 1) WHERE "store_id" = ${command.storeId}::uuid AND starts_with("mpath", ${currentMpath} || '.')`;
  }

  #toMissingReferenceError(
    error: Prisma.PrismaClientKnownRequestError,
  ): unknown {
    switch (getViolatedConstraint(error)) {
      case STORE_FOREIGN_KEY_CONSTRAINT:
        return new StoreNotFoundError(error);
      case TAX_CLASS_FOREIGN_KEY_CONSTRAINT:
        return new TaxClassNotFoundError(error);
      default:
        return new ProductCategoryNotFoundError(error);
    }
  }

  #toPersistenceError(error: unknown): unknown {
    if (isPrismaUnavailableError(error)) {
      return new ProductCategoryPersistenceUnavailableError(error);
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === FOREIGN_KEY_ERROR_CODE) {
        return this.#toMissingReferenceError(error);
      }

      if (error.code === NOT_FOUND_ERROR_CODE) {
        return new ProductCategoryNotFoundError(error);
      }

      if (error.code === UNIQUE_ERROR_CODE) {
        return new ProductCategoryHandleAlreadyUsedError(error);
      }
    }

    return error;
  }

  #toProductCategory(productCategory: PrismaProductCategory): ProductCategory {
    return {
      createdAt: productCategory.created_at,
      description: productCategory.description,
      handle: productCategory.handle,
      id: productCategory.id,
      isActive: productCategory.is_active,
      isInternal: productCategory.is_internal,
      mpath: productCategory.mpath,
      name: productCategory.name,
      parentCategoryId: productCategory.parent_category_id,
      rank: productCategory.rank,
      storeId: productCategory.store_id,
      taxClassId: productCategory.tax_class_id,
      updatedAt: productCategory.updated_at,
    };
  }
}

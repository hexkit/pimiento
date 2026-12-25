import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  Prisma,
  type PrismaClient,
  type ProductOptionValue as PrismaProductOptionValue,
} from '../../../../generated/prisma/client.js';
import { buildPageArgs } from '../../../../prisma/adapter/calculations/buildPageArgs.js';
import { getViolatedConstraint } from '../../../../prisma/adapter/calculations/getViolatedConstraint.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { type CreateManyProductOptionCommand } from '../../../application/models/CreateManyProductOptionCommand.js';
import { type CreateProductOptionCommand } from '../../../application/models/CreateProductOptionCommand.js';
import { type CreateProductOptionValueCommand } from '../../../application/models/CreateProductOptionValueCommand.js';
import { type DeleteManyProductOptionCommand } from '../../../application/models/DeleteManyProductOptionCommand.js';
import { type ProductOptionFindQuery } from '../../../application/models/ProductOptionFindQuery.js';
import { ProductOptionInUseError } from '../../../application/models/ProductOptionInUseError.js';
import { ProductOptionNotFoundError } from '../../../application/models/ProductOptionNotFoundError.js';
import { ProductOptionPersistenceUnavailableError } from '../../../application/models/ProductOptionPersistenceUnavailableError.js';
import { type ProductOptionValueToSet } from '../../../application/models/ProductOptionValueToSet.js';
import { type UpdateProductOptionCommand } from '../../../application/models/UpdateProductOptionCommand.js';
import { type ProductOptionPersistenceOutputPort } from '../../../application/ports/ProductOptionPersistenceOutputPort.js';
import { type ProductOption } from '../../../domain/models/ProductOption.js';
import { type ProductOptionValue } from '../../../domain/models/ProductOptionValue.js';
import { ProductOptionWhereInputFromFindFiltersBuilder } from '../builders/ProductOptionWhereInputFromFindFiltersBuilder.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';
const NOT_FOUND_ERROR_CODE: string = 'P2025';
const STORE_FOREIGN_KEY_CONSTRAINT: string = 'ProductOption_store_id_fkey';

type PrismaProductOption = Prisma.ProductOptionGetPayload<{
  include: { values: true };
}>;

@injectable()
export class ProductOptionPersistencePrismaAdapter implements ProductOptionPersistenceOutputPort {
  readonly #prismaClient: PrismaClient;
  readonly #productOptionWhereInputBuilder: ProductOptionWhereInputFromFindFiltersBuilder =
    new ProductOptionWhereInputFromFindFiltersBuilder();

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(
    command: CreateManyProductOptionCommand,
  ): Promise<void> {
    if (command.productOptions.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.$transaction([
        this.#prismaClient.productOption.createMany({
          data: command.productOptions.map(
            (
              productOption: CreateProductOptionCommand,
            ): Prisma.ProductOptionCreateManyInput => ({
              id: productOption.id,
              is_exclusive: false,
              store_id: productOption.storeId,
              title: productOption.title,
            }),
          ),
        }),
        this.#prismaClient.productOptionValue.createMany({
          data: command.productOptions.flatMap(
            (
              productOption: CreateProductOptionCommand,
            ): Prisma.ProductOptionValueCreateManyInput[] =>
              this.#toValueRows(productOption),
          ),
        }),
      ]);
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async deleteMany(
    command: DeleteManyProductOptionCommand,
  ): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    try {
      await this.#prismaClient.productOption.deleteMany({
        where: this.#productOptionWhereInputBuilder.build({
          ids: command.ids,
          storeIds: [command.storeId],
        }),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  public async findMany(
    query: ProductOptionFindQuery,
  ): Promise<ProductOption[]> {
    let productOptions: PrismaProductOption[];

    try {
      productOptions = await this.#prismaClient.productOption.findMany({
        ...buildPageArgs(query.pagination),
        include: { values: { orderBy: [{ rank: 'asc' }, { id: 'asc' }] } },
        orderBy: [{ title: 'asc' }, { id: 'asc' }],
        where: this.#productOptionWhereInputBuilder.build(query.filters),
      });
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }

    return productOptions.map(
      (productOption: PrismaProductOption): ProductOption =>
        this.#toProductOption(productOption),
    );
  }

  public async findOne(
    query: ProductOptionFindQuery,
  ): Promise<ProductOption | null> {
    const [productOption]: ProductOption[] = await this.findMany(query);

    return productOption ?? null;
  }

  public async update(command: UpdateProductOptionCommand): Promise<void> {
    try {
      await this.#prismaClient.$transaction(
        async (transactionClient: Prisma.TransactionClient): Promise<void> => {
          await transactionClient.productOption.update({
            data: {
              ...(command.title === undefined ? {} : { title: command.title }),
              updated_at: new Date(),
            },
            where: {
              id: command.id,
              store_id: command.storeId,
            },
          });

          if (command.values !== undefined) {
            await this.#replaceValues(
              transactionClient,
              command.id,
              command.values,
            );
          }
        },
      );
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  async #replaceValues(
    transactionClient: Prisma.TransactionClient,
    optionId: string,
    values: readonly ProductOptionValueToSet[],
  ): Promise<void> {
    await transactionClient.productOptionValue.deleteMany({
      where: {
        id: {
          notIn: values.flatMap((value: ProductOptionValueToSet): string[] =>
            value.id === undefined ? [] : [value.id],
          ),
        },
        option_id: optionId,
      },
    });

    for (const [rank, value] of values.entries()) {
      if (value.id === undefined) {
        await transactionClient.productOptionValue.create({
          data: { option_id: optionId, rank, value: value.value },
        });
      } else {
        await transactionClient.productOptionValue.update({
          data: { rank, value: value.value },
          where: { id: value.id, option_id: optionId },
        });
      }
    }
  }

  #toPersistenceError(error: unknown): unknown {
    if (isPrismaUnavailableError(error)) {
      return new ProductOptionPersistenceUnavailableError(error);
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === FOREIGN_KEY_ERROR_CODE) {
        return getViolatedConstraint(error) === STORE_FOREIGN_KEY_CONSTRAINT
          ? new StoreNotFoundError(error)
          : new ProductOptionInUseError(error);
      }

      if (error.code === NOT_FOUND_ERROR_CODE) {
        return new ProductOptionNotFoundError(error);
      }
    }

    return error;
  }

  #toProductOption(productOption: PrismaProductOption): ProductOption {
    return {
      createdAt: productOption.created_at,
      id: productOption.id,
      isExclusive: productOption.is_exclusive,
      storeId: productOption.store_id,
      title: productOption.title,
      updatedAt: productOption.updated_at,
      values: productOption.values.map(
        (value: PrismaProductOptionValue): ProductOptionValue => ({
          id: value.id,
          rank: value.rank,
          value: value.value,
        }),
      ),
    };
  }

  #toValueRows(
    productOption: CreateProductOptionCommand,
  ): Prisma.ProductOptionValueCreateManyInput[] {
    return productOption.values.map(
      (
        value: CreateProductOptionValueCommand,
        rank: number,
      ): Prisma.ProductOptionValueCreateManyInput => ({
        id: value.id,
        option_id: productOption.id,
        rank,
        value: value.value,
      }),
    );
  }
}

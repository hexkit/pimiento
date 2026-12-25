import 'reflect-metadata';

import { injectPrismaClient } from '@inversifyjs/prisma';
import { injectable } from 'inversify';

import {
  Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { buildPageArgs } from '../../../../prisma/adapter/calculations/buildPageArgs.js';
import { getViolatedConstraint } from '../../../../prisma/adapter/calculations/getViolatedConstraint.js';
import { isPrismaUnavailableError } from '../../../../prisma/adapter/calculations/isPrismaUnavailableError.js';
import { ProductImageNotFoundError } from '../../../../products/application/models/ProductImageNotFoundError.js';
import { ProductNotFoundError } from '../../../../products/application/models/ProductNotFoundError.js';
import { type PricedProductVariant } from '../../../application/models/PricedProductVariant.js';
import { type ProductVariantChanges } from '../../../application/models/ProductVariantChanges.js';
import { ProductVariantCodeAlreadyUsedError } from '../../../application/models/ProductVariantCodeAlreadyUsedError.js';
import { type ProductVariantFindQuery } from '../../../application/models/ProductVariantFindQuery.js';
import { ProductVariantNotFoundError } from '../../../application/models/ProductVariantNotFoundError.js';
import { ProductVariantOptionsAlreadyUsedError } from '../../../application/models/ProductVariantOptionsAlreadyUsedError.js';
import { ProductVariantOptionsInvalidError } from '../../../application/models/ProductVariantOptionsInvalidError.js';
import { ProductVariantPersistenceUnavailableError } from '../../../application/models/ProductVariantPersistenceUnavailableError.js';
import { type ProductVariantPersistenceOutputPort } from '../../../application/ports/ProductVariantPersistenceOutputPort.js';
import { buildOptionsKey } from '../../../domain/calculations/buildOptionsKey.js';
import { type ProductVariant } from '../../../domain/models/ProductVariant.js';
import { type ProductVariantOptionValue } from '../../../domain/models/ProductVariantOptionValue.js';
import { ProductVariantUpdateInputFromProductVariantChangesBuilder } from '../builders/ProductVariantUpdateInputFromProductVariantChangesBuilder.js';
import { ProductVariantWhereInputFromFindFiltersBuilder } from '../builders/ProductVariantWhereInputFromFindFiltersBuilder.js';
import {
  PRISMA_PRODUCT_VARIANT_INCLUDE,
  type PrismaProductVariant,
} from '../models/PrismaProductVariant.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';
const NOT_FOUND_ERROR_CODE: string = 'P2025';
const OPTIONS_UNIQUE_CONSTRAINT: string =
  'ProductVariant_product_id_options_key_key';
const UNIQUE_ERROR_CODE: string = 'P2002';

const ERROR_BUILDER_BY_FOREIGN_KEY: ReadonlyMap<
  unknown,
  (cause: unknown) => Error
> = new Map<unknown, (cause: unknown) => Error>([
  [
    'ProductVariant_product_id_fkey',
    (cause: unknown): Error => new ProductNotFoundError(cause),
  ],
  [
    'ProductVariantImage_image_id_product_id_fkey',
    (cause: unknown): Error => new ProductImageNotFoundError(cause),
  ],
  [
    'ProductVariantOptionValue_product_id_option_id_option_valu_fkey',
    (cause: unknown): Error => new ProductVariantOptionsInvalidError(cause),
  ],
]);

type ProductVariantRelations = Pick<
  PricedProductVariant,
  'id' | 'imageIds' | 'optionValues' | 'productId'
>;

@injectable()
export class ProductVariantPersistencePrismaAdapter implements ProductVariantPersistenceOutputPort {
  readonly #prismaClient: PrismaClient;
  readonly #productVariantUpdateInputBuilder: ProductVariantUpdateInputFromProductVariantChangesBuilder =
    new ProductVariantUpdateInputFromProductVariantChangesBuilder();
  readonly #productVariantWhereInputBuilder: ProductVariantWhereInputFromFindFiltersBuilder =
    new ProductVariantWhereInputFromFindFiltersBuilder();

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(
    productVariants: readonly PricedProductVariant[],
  ): Promise<void> {
    if (productVariants.length === 0) {
      return;
    }

    await this.#run(async (): Promise<void> =>
      this.#prismaClient.$transaction(
        async (transactionClient: Prisma.TransactionClient): Promise<void> => {
          await transactionClient.productVariant.createMany({
            data: productVariants.map(
              (
                productVariant: PricedProductVariant,
              ): Prisma.ProductVariantCreateManyInput =>
                this.#toRow(productVariant),
            ),
          });

          for (const productVariant of productVariants) {
            await this.#createOptionValues(transactionClient, productVariant);
            await this.#createImages(transactionClient, productVariant);
          }
        },
      ),
    );
  }

  public async deleteMany(ids: readonly string[]): Promise<void> {
    if (ids.length === 0) {
      return;
    }

    await this.#run(async (): Promise<unknown> =>
      this.#prismaClient.productVariant.deleteMany({
        where: this.#productVariantWhereInputBuilder.build({ ids }),
      }),
    );
  }

  public async findMany(
    query: ProductVariantFindQuery,
  ): Promise<ProductVariant[]> {
    const productVariants: PrismaProductVariant[] = await this.#run(
      async (): Promise<PrismaProductVariant[]> =>
        this.#prismaClient.productVariant.findMany({
          ...buildPageArgs(query.pagination),
          include: PRISMA_PRODUCT_VARIANT_INCLUDE,
          orderBy: [{ rank: 'asc' }, { title: 'asc' }, { id: 'asc' }],
          where: this.#productVariantWhereInputBuilder.build(query.filters),
        }),
    );

    return productVariants.map(
      (productVariant: PrismaProductVariant): ProductVariant =>
        this.#toProductVariant(productVariant),
    );
  }

  public async findOne(
    query: ProductVariantFindQuery,
  ): Promise<ProductVariant | null> {
    const [productVariant]: ProductVariant[] = await this.findMany(query);

    return productVariant ?? null;
  }

  public async update(changes: ProductVariantChanges): Promise<void> {
    await this.#run(async (): Promise<void> =>
      this.#prismaClient.$transaction(
        async (transactionClient: Prisma.TransactionClient): Promise<void> => {
          await transactionClient.productVariant.update({
            data: this.#productVariantUpdateInputBuilder.build(changes),
            where: {
              id: changes.id,
              product_id: changes.productId,
              store_id: changes.storeId,
            },
          });

          if (changes.optionValues !== undefined) {
            await transactionClient.productVariantOptionValue.deleteMany({
              where: { variant_id: changes.id },
            });
            await this.#createOptionValues(transactionClient, {
              id: changes.id,
              optionValues: changes.optionValues,
              productId: changes.productId,
            });
          }

          if (changes.imageIds !== undefined) {
            await transactionClient.productVariantImage.deleteMany({
              where: { variant_id: changes.id },
            });
            await this.#createImages(transactionClient, {
              id: changes.id,
              imageIds: changes.imageIds,
              productId: changes.productId,
            });
          }
        },
      ),
    );
  }

  async #createImages(
    transactionClient: Prisma.TransactionClient,
    productVariant: Omit<ProductVariantRelations, 'optionValues'>,
  ): Promise<void> {
    await transactionClient.productVariantImage.createMany({
      data: productVariant.imageIds.map(
        (imageId: string): Prisma.ProductVariantImageCreateManyInput => ({
          image_id: imageId,
          product_id: productVariant.productId,
          variant_id: productVariant.id,
        }),
      ),
    });
  }

  async #createOptionValues(
    transactionClient: Prisma.TransactionClient,
    productVariant: Omit<ProductVariantRelations, 'imageIds'>,
  ): Promise<void> {
    await transactionClient.productVariantOptionValue.createMany({
      data: productVariant.optionValues.map(
        (
          optionValue: ProductVariantOptionValue,
        ): Prisma.ProductVariantOptionValueCreateManyInput => ({
          option_id: optionValue.optionId,
          option_value_id: optionValue.valueId,
          product_id: productVariant.productId,
          variant_id: productVariant.id,
        }),
      ),
    });
  }

  async #run<TResult>(operation: () => Promise<TResult>): Promise<TResult> {
    try {
      return await operation();
    } catch (error: unknown) {
      throw this.#toPersistenceError(error);
    }
  }

  #toPersistenceError(error: unknown): unknown {
    if (isPrismaUnavailableError(error)) {
      return new ProductVariantPersistenceUnavailableError(error);
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === FOREIGN_KEY_ERROR_CODE) {
        return (
          ERROR_BUILDER_BY_FOREIGN_KEY.get(getViolatedConstraint(error))?.(
            error,
          ) ?? error
        );
      }

      if (error.code === NOT_FOUND_ERROR_CODE) {
        return new ProductVariantNotFoundError(error);
      }

      if (error.code === UNIQUE_ERROR_CODE) {
        return getViolatedConstraint(error) === OPTIONS_UNIQUE_CONSTRAINT
          ? new ProductVariantOptionsAlreadyUsedError(error)
          : new ProductVariantCodeAlreadyUsedError(error);
      }
    }

    return error;
  }

  #toProductVariant(productVariant: PrismaProductVariant): ProductVariant {
    return {
      barcode: productVariant.barcode,
      createdAt: productVariant.created_at,
      ean: productVariant.ean,
      height: productVariant.height,
      hsCode: productVariant.hs_code,
      id: productVariant.id,
      imageIds: productVariant.images.map(
        (image: PrismaProductVariant['images'][number]): string =>
          image.image_id,
      ),
      length: productVariant.length,
      material: productVariant.material,
      midCode: productVariant.mid_code,
      optionValueIds: productVariant.optionValues.map(
        (optionValue: PrismaProductVariant['optionValues'][number]): string =>
          optionValue.option_value_id,
      ),
      originCountry: productVariant.origin_country,
      priceSetId: productVariant.price_set_id,
      productId: productVariant.product_id,
      rank: productVariant.rank,
      sku: productVariant.sku,
      storeId: productVariant.store_id,
      thumbnail: productVariant.thumbnail,
      title: productVariant.title,
      upc: productVariant.upc,
      updatedAt: productVariant.updated_at,
      weight: productVariant.weight,
      width: productVariant.width,
    };
  }

  #toRow(
    productVariant: PricedProductVariant,
  ): Prisma.ProductVariantCreateManyInput {
    return {
      barcode: productVariant.barcode,
      ean: productVariant.ean,
      height: productVariant.height,
      hs_code: productVariant.hsCode,
      id: productVariant.id,
      length: productVariant.length,
      material: productVariant.material,
      mid_code: productVariant.midCode,
      options_key: buildOptionsKey(productVariant.optionValues),
      origin_country: productVariant.originCountry,
      price_set_id: productVariant.priceSetId,
      product_id: productVariant.productId,
      rank: productVariant.rank,
      sku: productVariant.sku,
      store_id: productVariant.storeId,
      thumbnail: productVariant.thumbnail,
      title: productVariant.title,
      upc: productVariant.upc,
      weight: productVariant.weight,
      width: productVariant.width,
    };
  }
}

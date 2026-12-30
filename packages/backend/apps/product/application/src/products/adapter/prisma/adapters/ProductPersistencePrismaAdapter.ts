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
import { ProductCategoryNotFoundError } from '../../../../productCategories/application/models/ProductCategoryNotFoundError.js';
import { ProductOptionInUseError } from '../../../../productOptions/application/models/ProductOptionInUseError.js';
import { ProductOptionNotFoundError } from '../../../../productOptions/application/models/ProductOptionNotFoundError.js';
import { ProductTagNotFoundError } from '../../../../productTags/application/models/ProductTagNotFoundError.js';
import { ProductTypeNotFoundError } from '../../../../productTypes/application/models/ProductTypeNotFoundError.js';
import { ShippingProfileNotFoundError } from '../../../../shippingProfileEntityRefs/application/models/ShippingProfileNotFoundError.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { type CreateManyProductCommand } from '../../../application/models/CreateManyProductCommand.js';
import { type CreateProductCommand } from '../../../application/models/CreateProductCommand.js';
import { type CreateProductImageCommand } from '../../../application/models/CreateProductImageCommand.js';
import { type ProductFindQuery } from '../../../application/models/ProductFindQuery.js';
import { ProductHandleAlreadyUsedError } from '../../../application/models/ProductHandleAlreadyUsedError.js';
import { ProductInvalidError } from '../../../application/models/ProductInvalidError.js';
import { ProductNotFoundError } from '../../../application/models/ProductNotFoundError.js';
import { ProductPersistenceUnavailableError } from '../../../application/models/ProductPersistenceUnavailableError.js';
import { type SetProductOptionCommand } from '../../../application/models/SetProductOptionCommand.js';
import { type UpdateProductCommand } from '../../../application/models/UpdateProductCommand.js';
import { type ProductPersistenceOutputPort } from '../../../application/ports/ProductPersistenceOutputPort.js';
import { areValidRelatedIds } from '../../../domain/calculations/areValidRelatedIds.js';
import { type Product } from '../../../domain/models/Product.js';
import { ProductFromPrismaProductBuilder } from '../builders/ProductFromPrismaProductBuilder.js';
import { ProductOptionRowsFromSetProductOptionCommandsBuilder } from '../builders/ProductOptionRowsFromSetProductOptionCommandsBuilder.js';
import { ProductUpdateInputFromUpdateProductCommandBuilder } from '../builders/ProductUpdateInputFromUpdateProductCommandBuilder.js';
import { ProductWhereInputFromFindFiltersBuilder } from '../builders/ProductWhereInputFromFindFiltersBuilder.js';
import {
  PRISMA_PRODUCT_INCLUDE,
  type PrismaProduct,
} from '../models/PrismaProduct.js';
import { type ProductOptionRows } from '../models/ProductOptionRows.js';

const FOREIGN_KEY_ERROR_CODE: string = 'P2003';
const HANDLE_UNIQUE_CONSTRAINT: string = 'Product_store_id_handle_key';
const NOT_FOUND_ERROR_CODE: string = 'P2025';
const UNIQUE_ERROR_CODE: string = 'P2002';

const ERROR_BUILDER_BY_FOREIGN_KEY: ReadonlyMap<
  unknown,
  (cause: unknown) => Error
> = new Map<unknown, (cause: unknown) => Error>([
  [
    'Product_shipping_profile_id_fkey',
    (cause: unknown): Error => new ShippingProfileNotFoundError(cause),
  ],
  [
    'Product_store_id_fkey',
    (cause: unknown): Error => new StoreNotFoundError(cause),
  ],
  [
    'Product_type_id_fkey',
    (cause: unknown): Error => new ProductTypeNotFoundError(cause),
  ],
  [
    'ProductCategoryProduct_category_id_fkey',
    (cause: unknown): Error => new ProductCategoryNotFoundError(cause),
  ],
  [
    'ProductProductOption_option_id_fkey',
    (cause: unknown): Error => new ProductOptionNotFoundError(cause),
  ],
  [
    'ProductProductOptionValue_option_value_id_option_id_fkey',
    (cause: unknown): Error => new ProductOptionNotFoundError(cause),
  ],
  [
    'ProductTagProduct_tag_id_fkey',
    (cause: unknown): Error => new ProductTagNotFoundError(cause),
  ],
  [
    'ProductVariantOptionValue_product_id_option_id_option_valu_fkey',
    (cause: unknown): Error => new ProductOptionInUseError(cause),
  ],
]);

@injectable()
export class ProductPersistencePrismaAdapter implements ProductPersistenceOutputPort {
  readonly #prismaClient: PrismaClient;
  readonly #productBuilder: ProductFromPrismaProductBuilder =
    new ProductFromPrismaProductBuilder();
  readonly #productOptionRowsBuilder: ProductOptionRowsFromSetProductOptionCommandsBuilder =
    new ProductOptionRowsFromSetProductOptionCommandsBuilder();
  readonly #productUpdateInputBuilder: ProductUpdateInputFromUpdateProductCommandBuilder =
    new ProductUpdateInputFromUpdateProductCommandBuilder();
  readonly #productWhereInputBuilder: ProductWhereInputFromFindFiltersBuilder =
    new ProductWhereInputFromFindFiltersBuilder();

  constructor(
    @injectPrismaClient
    prismaClient: PrismaClient,
  ) {
    this.#prismaClient = prismaClient;
  }

  public async createMany(command: CreateManyProductCommand): Promise<void> {
    if (command.products.length === 0) {
      return;
    }

    await this.#run(async (): Promise<void> =>
      this.#prismaClient.$transaction(
        async (transactionClient: Prisma.TransactionClient): Promise<void> => {
          for (const product of command.products) {
            await this.#create(transactionClient, command.storeId, product);
          }
        },
      ),
    );
  }

  public async deleteMany(ids: readonly string[]): Promise<void> {
    if (ids.length === 0) {
      return;
    }

    await this.#run(async (): Promise<void> =>
      this.#prismaClient.$transaction(
        async (transactionClient: Prisma.TransactionClient): Promise<void> => {
          const exclusiveOptions: { id: string }[] =
            await transactionClient.productOption.findMany({
              select: { id: true },
              where: {
                is_exclusive: true,
                products: { some: { product_id: { in: [...ids] } } },
              },
            });

          await transactionClient.product.deleteMany({
            where: this.#productWhereInputBuilder.build({ ids }),
          });

          await transactionClient.productOption.deleteMany({
            where: {
              id: {
                in: exclusiveOptions.map(
                  (option: { id: string }): string => option.id,
                ),
              },
            },
          });
        },
      ),
    );
  }

  public async findMany(query: ProductFindQuery): Promise<Product[]> {
    const products: PrismaProduct[] = await this.#run(
      async (): Promise<PrismaProduct[]> =>
        this.#prismaClient.product.findMany({
          ...buildPageArgs(query.pagination),
          include: PRISMA_PRODUCT_INCLUDE,
          orderBy: [{ title: 'asc' }, { id: 'asc' }],
          where: this.#productWhereInputBuilder.build(query.filters),
        }),
    );

    return products.map((product: PrismaProduct): Product =>
      this.#productBuilder.build(product),
    );
  }

  public async findOne(query: ProductFindQuery): Promise<Product | null> {
    const [product]: Product[] = await this.findMany(query);

    return product ?? null;
  }

  public async update(command: UpdateProductCommand): Promise<void> {
    await this.#run(async (): Promise<void> =>
      this.#prismaClient.$transaction(
        async (transactionClient: Prisma.TransactionClient): Promise<void> => {
          await transactionClient.product.update({
            data: this.#productUpdateInputBuilder.build(command),
            where: { id: command.id, store_id: command.storeId },
          });

          if (command.categoryIds !== undefined) {
            await transactionClient.productCategoryProduct.deleteMany({
              where: { product_id: command.id },
            });
            await this.#createCategories(
              transactionClient,
              command.id,
              command.categoryIds,
            );
          }

          if (command.tagIds !== undefined) {
            await transactionClient.productTagProduct.deleteMany({
              where: { product_id: command.id },
            });
            await this.#createTags(
              transactionClient,
              command.id,
              command.tagIds,
            );
          }

          await this.#changeCategories(transactionClient, command);
          await this.#changeTags(transactionClient, command);

          if (command.images !== undefined) {
            await this.#replaceImages(
              transactionClient,
              command.id,
              command.images,
            );
          }

          if (command.options !== undefined) {
            await this.#replaceOptions(
              transactionClient,
              command,
              command.options,
            );
          }
        },
      ),
    );
  }

  #assertValidRelatedIds(ids: readonly string[]): void {
    if (!areValidRelatedIds(ids)) {
      throw new ProductInvalidError();
    }
  }

  // The product row is already locked by its update, so two requests cannot both add the last category allowed.
  async #changeCategories(
    transactionClient: Prisma.TransactionClient,
    command: UpdateProductCommand,
  ): Promise<void> {
    if (command.categoryIdsToRemove.length > 0) {
      await transactionClient.productCategoryProduct.deleteMany({
        where: {
          category_id: { in: [...command.categoryIdsToRemove] },
          product_id: command.id,
        },
      });
    }

    if (command.categoryIdsToAdd.length > 0) {
      await this.#createCategories(
        transactionClient,
        command.id,
        command.categoryIdsToAdd,
      );

      const categories: { category_id: string }[] =
        await transactionClient.productCategoryProduct.findMany({
          select: { category_id: true },
          where: { product_id: command.id },
        });

      this.#assertValidRelatedIds(
        categories.map(
          (category: { category_id: string }): string => category.category_id,
        ),
      );
    }
  }

  async #changeTags(
    transactionClient: Prisma.TransactionClient,
    command: UpdateProductCommand,
  ): Promise<void> {
    if (command.tagIdsToRemove.length > 0) {
      await transactionClient.productTagProduct.deleteMany({
        where: {
          product_id: command.id,
          tag_id: { in: [...command.tagIdsToRemove] },
        },
      });
    }

    if (command.tagIdsToAdd.length > 0) {
      await this.#createTags(
        transactionClient,
        command.id,
        command.tagIdsToAdd,
      );

      const tags: { tag_id: string }[] =
        await transactionClient.productTagProduct.findMany({
          select: { tag_id: true },
          where: { product_id: command.id },
        });

      this.#assertValidRelatedIds(
        tags.map((tag: { tag_id: string }): string => tag.tag_id),
      );
    }
  }

  async #create(
    transactionClient: Prisma.TransactionClient,
    storeId: string,
    product: CreateProductCommand,
  ): Promise<void> {
    const optionRows: ProductOptionRows = this.#productOptionRowsBuilder.build(
      { productId: product.id, storeId },
      product.options,
    );

    await transactionClient.product.createMany({
      data: [
        {
          description: product.description,
          handle: product.handle,
          height: product.height,
          hs_code: product.hsCode,
          id: product.id,
          length: product.length,
          material: product.material,
          mid_code: product.midCode,
          origin_country: product.originCountry,
          shipping_profile_id: product.shippingProfileId,
          status: product.status,
          store_id: storeId,
          subtitle: product.subtitle,
          thumbnail: product.thumbnail,
          title: product.title,
          type_id: product.typeId,
          weight: product.weight,
          width: product.width,
        },
      ],
    });

    await transactionClient.productImage.createMany({
      data: product.images.map(
        (
          image: CreateProductImageCommand,
          rank: number,
        ): Prisma.ProductImageCreateManyInput => ({
          id: image.id,
          product_id: product.id,
          rank,
          url: image.url,
        }),
      ),
    });

    await this.#createCategories(
      transactionClient,
      product.id,
      product.categoryIds,
    );
    await this.#createTags(transactionClient, product.id, product.tagIds);
    await this.#createExclusiveOptions(transactionClient, optionRows);
    await transactionClient.productProductOption.createMany({
      data: optionRows.productOptions,
    });
    await transactionClient.productProductOptionValue.createMany({
      data: optionRows.productOptionValues,
    });
  }

  async #createCategories(
    transactionClient: Prisma.TransactionClient,
    productId: string,
    categoryIds: readonly string[],
  ): Promise<void> {
    await transactionClient.productCategoryProduct.createMany({
      data: categoryIds.map(
        (categoryId: string): Prisma.ProductCategoryProductCreateManyInput => ({
          category_id: categoryId,
          product_id: productId,
        }),
      ),
      skipDuplicates: true,
    });
  }

  async #createExclusiveOptions(
    transactionClient: Prisma.TransactionClient,
    optionRows: ProductOptionRows,
  ): Promise<void> {
    await transactionClient.productOption.createMany({
      data: optionRows.exclusiveOptions,
    });
    await transactionClient.productOptionValue.createMany({
      data: optionRows.exclusiveOptionValues,
    });
  }

  async #createTags(
    transactionClient: Prisma.TransactionClient,
    productId: string,
    tagIds: readonly string[],
  ): Promise<void> {
    await transactionClient.productTagProduct.createMany({
      data: tagIds.map(
        (tagId: string): Prisma.ProductTagProductCreateManyInput => ({
          product_id: productId,
          tag_id: tagId,
        }),
      ),
      skipDuplicates: true,
    });
  }

  async #replaceImages(
    transactionClient: Prisma.TransactionClient,
    productId: string,
    images: readonly CreateProductImageCommand[],
  ): Promise<void> {
    await transactionClient.productImage.deleteMany({
      where: {
        product_id: productId,
        url: {
          notIn: images.map(
            (image: CreateProductImageCommand): string => image.url,
          ),
        },
      },
    });

    for (const [rank, image] of images.entries()) {
      await transactionClient.productImage.upsert({
        create: { id: image.id, product_id: productId, rank, url: image.url },
        update: { rank },
        where: { product_id_url: { product_id: productId, url: image.url } },
      });
    }
  }

  async #replaceOptions(
    transactionClient: Prisma.TransactionClient,
    command: UpdateProductCommand,
    options: readonly SetProductOptionCommand[],
  ): Promise<void> {
    const optionRows: ProductOptionRows = this.#productOptionRowsBuilder.build(
      { productId: command.id, storeId: command.storeId },
      options,
    );
    const optionIds: string[] = optionRows.productOptions.map(
      (row: Prisma.ProductProductOptionCreateManyInput): string =>
        row.option_id,
    );
    const droppedExclusiveOptions: { id: string }[] =
      await transactionClient.productOption.findMany({
        select: { id: true },
        where: {
          id: { notIn: optionIds },
          is_exclusive: true,
          products: { some: { product_id: command.id } },
        },
      });

    await transactionClient.productProductOptionValue.deleteMany({
      where: {
        option_value_id: {
          notIn: optionRows.productOptionValues.map(
            (row: Prisma.ProductProductOptionValueCreateManyInput): string =>
              row.option_value_id,
          ),
        },
        product_id: command.id,
      },
    });
    await transactionClient.productProductOption.deleteMany({
      where: { option_id: { notIn: optionIds }, product_id: command.id },
    });
    await transactionClient.productOption.deleteMany({
      where: {
        id: {
          in: droppedExclusiveOptions.map(
            (option: { id: string }): string => option.id,
          ),
        },
      },
    });

    await this.#createExclusiveOptions(transactionClient, optionRows);

    for (const row of optionRows.productOptions) {
      await transactionClient.productProductOption.upsert({
        create: row,
        update: { rank: row.rank },
        where: {
          product_id_option_id: {
            option_id: row.option_id,
            product_id: row.product_id,
          },
        },
      });
    }

    await transactionClient.productProductOptionValue.createMany({
      data: optionRows.productOptionValues,
      skipDuplicates: true,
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
      return new ProductPersistenceUnavailableError(error);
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
        return new ProductNotFoundError(error);
      }

      if (
        error.code === UNIQUE_ERROR_CODE &&
        getViolatedConstraint(error) === HANDLE_UNIQUE_CONSTRAINT
      ) {
        return new ProductHandleAlreadyUsedError(error);
      }
    }

    return error;
  }
}

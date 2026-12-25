import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';
import { env } from 'node:process';

import { parseEnvironment } from '@pimiento/backend-env';
import { PrismaPg } from '@prisma/adapter-pg';

import { processEnvironmentSchema } from '../../../../env/application/schemas/processEnvironmentSchema.js';
import { PrismaClient } from '../../../../generated/prisma/client.js';
import { ProductOptionPersistencePrismaAdapter } from '../../../../productOptions/adapter/prisma/adapters/ProductOptionPersistencePrismaAdapter.js';
import { CreateManyProductOptionCommand } from '../../../../productOptions/application/models/CreateManyProductOptionCommand.js';
import { DeleteManyProductOptionCommand } from '../../../../productOptions/application/models/DeleteManyProductOptionCommand.js';
import { ProductOptionFindQuery } from '../../../../productOptions/application/models/ProductOptionFindQuery.js';
import { ProductOptionInUseError } from '../../../../productOptions/application/models/ProductOptionInUseError.js';
import { ProductTagNotFoundError } from '../../../../productTags/application/models/ProductTagNotFoundError.js';
import { ProductVariantPersistencePrismaAdapter } from '../../../../productVariants/adapter/prisma/adapters/ProductVariantPersistencePrismaAdapter.js';
import { PricedProductVariantFixtures } from '../../../../productVariants/application/fixtures/PricedProductVariantFixtures.js';
import { type PricedProductVariant } from '../../../../productVariants/application/models/PricedProductVariant.js';
import { ProductVariantCodeAlreadyUsedError } from '../../../../productVariants/application/models/ProductVariantCodeAlreadyUsedError.js';
import { ProductVariantFindQuery } from '../../../../productVariants/application/models/ProductVariantFindQuery.js';
import { ProductVariantOptionsAlreadyUsedError } from '../../../../productVariants/application/models/ProductVariantOptionsAlreadyUsedError.js';
import { ProductVariantOptionsInvalidError } from '../../../../productVariants/application/models/ProductVariantOptionsInvalidError.js';
import { type ProductVariant } from '../../../../productVariants/domain/models/ProductVariant.js';
import { CreateProductCommandFixtures } from '../../../application/fixtures/CreateProductCommandFixtures.js';
import { UpdateProductCommandFixtures } from '../../../application/fixtures/UpdateProductCommandFixtures.js';
import { CreateManyProductCommand } from '../../../application/models/CreateManyProductCommand.js';
import { type CreateProductCommand } from '../../../application/models/CreateProductCommand.js';
import { ProductFindQuery } from '../../../application/models/ProductFindQuery.js';
import { ProductHandleAlreadyUsedError } from '../../../application/models/ProductHandleAlreadyUsedError.js';
import { type UpdateProductCommand } from '../../../application/models/UpdateProductCommand.js';
import { type Product } from '../../../domain/models/Product.js';
import { ProductPersistencePrismaAdapter } from './ProductPersistencePrismaAdapter.js';

async function catchError(callback: () => Promise<unknown>): Promise<unknown> {
  try {
    await callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(ProductPersistencePrismaAdapter, () => {
  let largeValueId: string;
  let optionAdapter: ProductOptionPersistencePrismaAdapter;
  let optionId: string;
  let prismaClient: PrismaClient;
  let productAdapter: ProductPersistencePrismaAdapter;
  let smallValueId: string;
  let storeId: string;
  let variantAdapter: ProductVariantPersistencePrismaAdapter;

  async function createProduct(
    changes: Partial<CreateProductCommand> = {},
  ): Promise<string> {
    const id: string = randomUUID();

    await productAdapter.createMany(
      new CreateManyProductCommand({
        products: [
          {
            ...CreateProductCommandFixtures.withRequiredFieldsOnly,
            handle: id,
            id,
            options: [
              {
                kind: 'existing',
                optionId,
                valueIds: [largeValueId, smallValueId],
              },
            ],
            ...changes,
          },
        ],
        storeId,
      }),
    );

    return id;
  }

  async function createVariant(
    productId: string,
    changes: Partial<PricedProductVariant> = {},
  ): Promise<string> {
    const id: string = randomUUID();

    await variantAdapter.createMany([
      {
        ...PricedProductVariantFixtures.withRequiredFieldsOnly,
        id,
        optionValues: [{ optionId, valueId: smallValueId }],
        priceSetId: randomUUID(),
        productId,
        storeId,
        ...changes,
      },
    ]);

    return id;
  }

  async function findProduct(id: string): Promise<Product | null> {
    return productAdapter.findOne(
      new ProductFindQuery({ filters: { ids: [id] } }),
    );
  }

  async function findVariant(id: string): Promise<ProductVariant | null> {
    return variantAdapter.findOne(
      new ProductVariantFindQuery({ filters: { ids: [id] } }),
    );
  }

  async function updateProduct(
    id: string,
    changes: Partial<UpdateProductCommand>,
  ): Promise<void> {
    await productAdapter.update({
      ...UpdateProductCommandFixtures.withNoChanges,
      ...changes,
      id,
      storeId,
    });
  }

  beforeAll(async () => {
    prismaClient = new PrismaClient({
      adapter: new PrismaPg(
        parseEnvironment(processEnvironmentSchema, env).databaseUrl,
      ),
    });
    storeId = randomUUID();

    await prismaClient.storeEntityRef.create({ data: { id: storeId } });

    optionAdapter = new ProductOptionPersistencePrismaAdapter(prismaClient);
    productAdapter = new ProductPersistencePrismaAdapter(prismaClient);
    variantAdapter = new ProductVariantPersistencePrismaAdapter(prismaClient);
    largeValueId = randomUUID();
    optionId = randomUUID();
    smallValueId = randomUUID();

    await optionAdapter.createMany(
      new CreateManyProductOptionCommand([
        {
          id: optionId,
          storeId,
          title: 'Size',
          values: [
            { id: smallValueId, value: 'S' },
            { id: largeValueId, value: 'L' },
          ],
        },
      ]),
    );
  });

  afterAll(async () => {
    await prismaClient.productVariant.deleteMany({
      where: { store_id: storeId },
    });
    await prismaClient.product.deleteMany({ where: { store_id: storeId } });
    await prismaClient.storeEntityRef.delete({ where: { id: storeId } });
    await prismaClient.$disconnect();
  });

  describe('having a product with a shared option', () => {
    describe('when it is found', () => {
      let result: Product | null;

      beforeAll(async () => {
        result = await findProduct(await createProduct());
      });

      it('should answer the values in the order of the option', () => {
        expect(result?.options).toStrictEqual([
          { optionId, valueIds: [smallValueId, largeValueId] },
        ]);
      });
    });

    describe('when the shared option is deleted', () => {
      let thrown: unknown;

      beforeAll(async () => {
        await createProduct();

        thrown = await catchError(async () =>
          optionAdapter.deleteMany(
            new DeleteManyProductOptionCommand({ ids: [optionId], storeId }),
          ),
        );
      });

      it('should throw a ProductOptionInUseError', () => {
        expect(ProductOptionInUseError.is(thrown)).toBe(true);
      });
    });

    describe('when an update of the shared option drops a value the product offers', () => {
      let thrown: unknown;

      beforeAll(async () => {
        await createProduct();

        thrown = await catchError(async () =>
          optionAdapter.update({
            id: optionId,
            storeId,
            title: undefined,
            values: [{ id: smallValueId, value: 'S' }],
          }),
        );
      });

      it('should throw a ProductOptionInUseError', () => {
        expect(ProductOptionInUseError.is(thrown)).toBe(true);
      });
    });
  });

  describe('having a product with an exclusive option', () => {
    async function createProductWithExclusiveOption(): Promise<
      [string, string]
    > {
      const exclusiveOptionId: string = randomUUID();
      const productId: string = await createProduct({
        options: [
          {
            id: exclusiveOptionId,
            kind: 'exclusive',
            title: 'Engraving',
            values: [{ id: randomUUID(), value: 'Initials' }],
          },
        ],
      });

      return [productId, exclusiveOptionId];
    }

    async function findOption(id: string): Promise<unknown> {
      return optionAdapter.findOne(
        new ProductOptionFindQuery({ filters: { ids: [id] } }),
      );
    }

    describe('when an update drops the option', () => {
      let exclusiveOptionId: string;

      beforeAll(async () => {
        const [productId, createdOptionId]: [string, string] =
          await createProductWithExclusiveOption();

        exclusiveOptionId = createdOptionId;

        await updateProduct(productId, { options: [] });
      });

      it('should delete the option', async () => {
        await expect(findOption(exclusiveOptionId)).resolves.toBeNull();
      });
    });

    describe('when the product is deleted', () => {
      let exclusiveOptionId: string;

      beforeAll(async () => {
        const [productId, createdOptionId]: [string, string] =
          await createProductWithExclusiveOption();

        exclusiveOptionId = createdOptionId;

        await productAdapter.deleteMany([productId]);
      });

      it('should delete the option', async () => {
        await expect(findOption(exclusiveOptionId)).resolves.toBeNull();
      });
    });
  });

  describe('having a product with images', () => {
    describe('when an update keeps one image and adds another before it', () => {
      let keptImageId: string;
      let newImageId: string;
      let result: Product | null;
      let variant: ProductVariant | null;

      beforeAll(async () => {
        const droppedImageId: string = randomUUID();

        keptImageId = randomUUID();
        newImageId = randomUUID();

        const productId: string = await createProduct({
          images: [
            { id: keptImageId, url: 'https://cdn.example.com/kept.png' },
            {
              id: droppedImageId,
              url: 'https://cdn.example.com/dropped.png',
            },
          ],
        });
        const variantId: string = await createVariant(productId, {
          imageIds: [droppedImageId, keptImageId],
        });

        await updateProduct(productId, {
          images: [
            { id: newImageId, url: 'https://cdn.example.com/new.png' },
            { id: randomUUID(), url: 'https://cdn.example.com/kept.png' },
          ],
        });

        result = await findProduct(productId);
        variant = await findVariant(variantId);
      });

      it('should keep the identifier of the image that remains', () => {
        expect(result?.images).toStrictEqual([
          { id: newImageId, rank: 0, url: 'https://cdn.example.com/new.png' },
          {
            id: keptImageId,
            rank: 1,
            url: 'https://cdn.example.com/kept.png',
          },
        ]);
      });

      it('should remove the dropped image from the variant', () => {
        expect(variant?.imageIds).toStrictEqual([keptImageId]);
      });
    });
  });

  describe('having a product with a variant', () => {
    describe('when an update drops the option value the variant has', () => {
      let thrown: unknown;

      beforeAll(async () => {
        const productId: string = await createProduct();

        await createVariant(productId);

        thrown = await catchError(async () =>
          updateProduct(productId, {
            options: [{ kind: 'existing', optionId, valueIds: [largeValueId] }],
          }),
        );
      });

      it('should throw a ProductOptionInUseError', () => {
        expect(ProductOptionInUseError.is(thrown)).toBe(true);
      });
    });

    describe('when an update drops an option value no variant has', () => {
      let result: Product | null;

      beforeAll(async () => {
        const productId: string = await createProduct();

        await createVariant(productId);
        await updateProduct(productId, {
          options: [{ kind: 'existing', optionId, valueIds: [smallValueId] }],
        });

        result = await findProduct(productId);
      });

      it('should offer the other value only', () => {
        expect(result?.options).toStrictEqual([
          { optionId, valueIds: [smallValueId] },
        ]);
      });
    });

    describe('when another variant with the same option values is created', () => {
      let thrown: unknown;

      beforeAll(async () => {
        const productId: string = await createProduct();

        await createVariant(productId);

        thrown = await catchError(async () => createVariant(productId));
      });

      it('should throw a ProductVariantOptionsAlreadyUsedError', () => {
        expect(ProductVariantOptionsAlreadyUsedError.is(thrown)).toBe(true);
      });
    });

    describe('when a variant of another product with the same SKU is created', () => {
      let thrown: unknown;

      beforeAll(async () => {
        await createVariant(await createProduct(), { sku: 'SHIRT-S' });

        const otherProductId: string = await createProduct();

        thrown = await catchError(async () =>
          createVariant(otherProductId, { sku: 'SHIRT-S' }),
        );
      });

      it('should throw a ProductVariantCodeAlreadyUsedError', () => {
        expect(ProductVariantCodeAlreadyUsedError.is(thrown)).toBe(true);
      });
    });

    describe('when a variant with a value the product does not offer is created', () => {
      let thrown: unknown;

      beforeAll(async () => {
        const productId: string = await createProduct({
          options: [{ kind: 'existing', optionId, valueIds: [smallValueId] }],
        });

        thrown = await catchError(async () =>
          createVariant(productId, {
            optionValues: [{ optionId, valueId: largeValueId }],
          }),
        );
      });

      it('should throw a ProductVariantOptionsInvalidError', () => {
        expect(ProductVariantOptionsInvalidError.is(thrown)).toBe(true);
      });
    });
  });

  describe('having a handle another product of the store has', () => {
    describe('when a product is created', () => {
      let thrown: unknown;

      beforeAll(async () => {
        await createProduct({ handle: 'linen-shirt' });

        thrown = await catchError(async () =>
          createProduct({ handle: 'linen-shirt' }),
        );
      });

      it('should throw a ProductHandleAlreadyUsedError', () => {
        expect(ProductHandleAlreadyUsedError.is(thrown)).toBe(true);
      });
    });
  });

  describe('having a tag that was deleted meanwhile', () => {
    describe('when a product is created', () => {
      let thrown: unknown;

      beforeAll(async () => {
        thrown = await catchError(async () =>
          createProduct({ tagIds: [randomUUID()] }),
        );
      });

      it('should throw a ProductTagNotFoundError', () => {
        expect(ProductTagNotFoundError.is(thrown)).toBe(true);
      });
    });
  });
});

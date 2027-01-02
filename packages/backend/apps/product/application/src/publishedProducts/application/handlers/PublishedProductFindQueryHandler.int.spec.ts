import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';
import { env } from 'node:process';

import { parseEnvironment } from '@pimiento/backend-env';
import { PrismaPg } from '@prisma/adapter-pg';

import { processEnvironmentSchema } from '../../../env/application/schemas/processEnvironmentSchema.js';
import { PrismaClient } from '../../../generated/prisma/client.js';
import { ProductOptionPersistencePrismaAdapter } from '../../../productOptions/adapter/prisma/adapters/ProductOptionPersistencePrismaAdapter.js';
import { CreateManyProductOptionCommand } from '../../../productOptions/application/models/CreateManyProductOptionCommand.js';
import { ProductPersistencePrismaAdapter } from '../../../products/adapter/prisma/adapters/ProductPersistencePrismaAdapter.js';
import { CreateProductCommandFixtures } from '../../../products/application/fixtures/CreateProductCommandFixtures.js';
import { CreateManyProductCommand } from '../../../products/application/models/CreateManyProductCommand.js';
import { ProductStatus } from '../../../products/domain/models/ProductStatus.js';
import { type PublishedProduct } from '../../domain/models/PublishedProduct.js';
import { PublishedProductFindQuery } from '../models/PublishedProductFindQuery.js';
import { PublishedProductFindQueryHandler } from './PublishedProductFindQueryHandler.js';

describe(PublishedProductFindQueryHandler, () => {
  let mediumValueId: string;
  let optionId: string;
  let prismaClient: PrismaClient;
  let productAdapter: ProductPersistencePrismaAdapter;
  let publishedProductFindQueryHandler: PublishedProductFindQueryHandler;
  let smallValueId: string;
  let storeId: string;

  async function createProduct(status: ProductStatus): Promise<string> {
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
                valueIds: [mediumValueId, smallValueId],
              },
            ],
            status,
          },
        ],
        storeId,
      }),
    );

    return id;
  }

  async function findPublishedProducts(
    productId: string,
    productStoreId: string,
  ): Promise<PublishedProduct[]> {
    return publishedProductFindQueryHandler.handle(
      new PublishedProductFindQuery({
        filters: { ids: [productId], storeIds: [productStoreId] },
        pagination: { page: 1, pageSize: 5 },
      }),
    );
  }

  beforeAll(async () => {
    prismaClient = new PrismaClient({
      adapter: new PrismaPg(
        parseEnvironment(processEnvironmentSchema, env).databaseUrl,
      ),
    });
    mediumValueId = randomUUID();
    optionId = randomUUID();
    smallValueId = randomUUID();
    storeId = randomUUID();

    await prismaClient.storeEntityRef.create({ data: { id: storeId } });

    const productOptionAdapter: ProductOptionPersistencePrismaAdapter =
      new ProductOptionPersistencePrismaAdapter(prismaClient);

    productAdapter = new ProductPersistencePrismaAdapter(prismaClient);
    publishedProductFindQueryHandler = new PublishedProductFindQueryHandler(
      productOptionAdapter,
      productAdapter,
    );

    await productOptionAdapter.createMany(
      new CreateManyProductOptionCommand([
        {
          id: optionId,
          storeId,
          title: 'Size',
          values: [
            { id: smallValueId, value: 'S' },
            { id: mediumValueId, value: 'M' },
            { id: randomUUID(), value: 'L' },
          ],
        },
      ]),
    );
  });

  afterAll(async () => {
    await prismaClient.product.deleteMany({ where: { store_id: storeId } });
    await prismaClient.storeEntityRef.delete({ where: { id: storeId } });
    await prismaClient.$disconnect();
  });

  describe('.handle', () => {
    describe('having a published product that offers two of the three values of an option', () => {
      let productId: string;

      beforeAll(async () => {
        productId = await createProduct(ProductStatus.published);
      });

      describe('when called with its store', () => {
        let result: PublishedProduct[];

        beforeAll(async () => {
          result = await findPublishedProducts(productId, storeId);
        });

        it('should return the product with the values it offers', () => {
          expect(result).toStrictEqual([
            expect.objectContaining({
              id: productId,
              options: [
                {
                  id: optionId,
                  title: 'Size',
                  values: [
                    { id: smallValueId, rank: 0, value: 'S' },
                    { id: mediumValueId, rank: 1, value: 'M' },
                  ],
                },
              ],
            }),
          ]);
        });
      });

      describe('when called with another store', () => {
        let result: PublishedProduct[];

        beforeAll(async () => {
          result = await findPublishedProducts(productId, randomUUID());
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having a draft', () => {
      describe('when called with its store', () => {
        let result: PublishedProduct[];

        beforeAll(async () => {
          result = await findPublishedProducts(
            await createProduct(ProductStatus.draft),
            storeId,
          );
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });
  });
});

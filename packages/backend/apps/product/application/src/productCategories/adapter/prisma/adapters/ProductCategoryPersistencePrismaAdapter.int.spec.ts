import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';
import { env } from 'node:process';

import { parseEnvironment } from '@pimiento/backend-env';
import { PrismaPg } from '@prisma/adapter-pg';

import { processEnvironmentSchema } from '../../../../env/application/schemas/processEnvironmentSchema.js';
import { PrismaClient } from '../../../../generated/prisma/client.js';
import { TaxClassEntityRefPersistencePrismaAdapter } from '../../../../taxClassEntityRefs/adapter/prisma/adapters/TaxClassEntityRefPersistencePrismaAdapter.js';
import { TaxClassNotFoundError } from '../../../../taxClassEntityRefs/application/models/TaxClassNotFoundError.js';
import { UpdateProductCategoryCommandFixtures } from '../../../application/fixtures/UpdateProductCategoryCommandFixtures.js';
import { CreateManyProductCategoryCommand } from '../../../application/models/CreateManyProductCategoryCommand.js';
import { DeleteManyProductCategoryCommand } from '../../../application/models/DeleteManyProductCategoryCommand.js';
import { ProductCategoryFindQuery } from '../../../application/models/ProductCategoryFindQuery.js';
import { ProductCategoryHandleAlreadyUsedError } from '../../../application/models/ProductCategoryHandleAlreadyUsedError.js';
import { ProductCategoryHasChildrenError } from '../../../application/models/ProductCategoryHasChildrenError.js';
import { ProductCategoryNotFoundError } from '../../../application/models/ProductCategoryNotFoundError.js';
import { ProductCategoryParentInvalidError } from '../../../application/models/ProductCategoryParentInvalidError.js';
import { type ProductCategory } from '../../../domain/models/ProductCategory.js';
import { ProductCategoryPersistencePrismaAdapter } from './ProductCategoryPersistencePrismaAdapter.js';

const RACE_ROUNDS: number = 10;

async function catchError(callback: () => Promise<unknown>): Promise<unknown> {
  try {
    await callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(ProductCategoryPersistencePrismaAdapter, () => {
  let adapter: ProductCategoryPersistencePrismaAdapter;
  let prismaClient: PrismaClient;
  let storeId: string;

  async function createCategory(
    parentCategoryId: string | null,
    handle: string = randomUUID(),
    taxClassId: string | null = null,
    name: string = 'Category',
  ): Promise<string> {
    const id: string = randomUUID();

    await adapter.createMany(
      new CreateManyProductCategoryCommand([
        {
          description: '',
          handle,
          id,
          isActive: true,
          isInternal: false,
          name,
          parentCategoryId,
          rank: 0,
          storeId,
          taxClassId,
        },
      ]),
    );

    return id;
  }

  async function findMpath(id: string): Promise<string | undefined> {
    const category: ProductCategory | null = await adapter.findOne(
      new ProductCategoryFindQuery({ filters: { ids: [id] } }),
    );

    return category?.mpath;
  }

  async function move(
    id: string,
    parentCategoryId: string | null,
  ): Promise<void> {
    await adapter.update({
      ...UpdateProductCategoryCommandFixtures.withNoChanges,
      id,
      parentCategoryId,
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

    adapter = new ProductCategoryPersistencePrismaAdapter(prismaClient);
  });

  afterAll(async () => {
    await prismaClient.storeEntityRef.delete({ where: { id: storeId } });
    await prismaClient.$disconnect();
  });

  describe('having a category with a child and a grandchild', () => {
    describe('when the child moves to another root', () => {
      let childId: string;
      let grandchildId: string;
      let otherRootId: string;

      beforeAll(async () => {
        childId = await createCategory(await createCategory(null));
        grandchildId = await createCategory(childId);
        otherRootId = await createCategory(null);

        await move(childId, otherRootId);
      });

      it('should update the path of the child', async () => {
        await expect(findMpath(childId)).resolves.toBe(
          `${otherRootId}.${childId}`,
        );
      });

      it('should update the path of the grandchild', async () => {
        await expect(findMpath(grandchildId)).resolves.toBe(
          `${otherRootId}.${childId}.${grandchildId}`,
        );
      });
    });

    describe('when the category moves below its grandchild', () => {
      let thrown: unknown;

      beforeAll(async () => {
        const rootId: string = await createCategory(null);
        const grandchildId: string = await createCategory(
          await createCategory(rootId),
        );

        thrown = await catchError(async () => move(rootId, grandchildId));
      });

      it('should throw a ProductCategoryParentInvalidError', () => {
        expect(ProductCategoryParentInvalidError.is(thrown)).toBe(true);
      });
    });

    describe('when only the category is deleted', () => {
      let thrown: unknown;

      beforeAll(async () => {
        const rootId: string = await createCategory(null);

        await createCategory(rootId);

        thrown = await catchError(async () =>
          adapter.deleteMany(
            new DeleteManyProductCategoryCommand({ ids: [rootId], storeId }),
          ),
        );
      });

      it('should throw a ProductCategoryHasChildrenError', () => {
        expect(ProductCategoryHasChildrenError.is(thrown)).toBe(true);
      });
    });

    describe('when the category is deleted with its child', () => {
      let rootId: string;

      beforeAll(async () => {
        rootId = await createCategory(null);

        await adapter.deleteMany(
          new DeleteManyProductCategoryCommand({
            ids: [rootId, await createCategory(rootId)],
            storeId,
          }),
        );
      });

      it('should delete the category', async () => {
        await expect(findMpath(rootId)).resolves.toBeUndefined();
      });
    });
  });

  describe('having two root categories', () => {
    describe('when each moves below the other concurrently, many times', () => {
      let succeededMoves: number[];

      beforeAll(async () => {
        succeededMoves = await Promise.all(
          Array.from({ length: RACE_ROUNDS }, async (): Promise<number> => {
            const firstId: string = await createCategory(null);
            const secondId: string = await createCategory(null);
            const results: PromiseSettledResult<void>[] =
              await Promise.allSettled([
                move(firstId, secondId),
                move(secondId, firstId),
              ]);

            return results.filter(
              (result: PromiseSettledResult<void>): boolean =>
                result.status === 'fulfilled',
            ).length;
          }),
        );
      });

      it('should let only one of the moves succeed', () => {
        expect(succeededMoves).toStrictEqual(
          Array.from({ length: RACE_ROUNDS }, (): number => 1),
        );
      });
    });
  });

  describe('having categories with short and wildcard names', () => {
    const NAMES_FIXTURE: readonly string[] = ['TV', 'TV stands', '%', 'C#'];

    let ids: string[];

    beforeAll(async () => {
      ids = await Promise.all(
        NAMES_FIXTURE.map(async (name: string): Promise<string> =>
          createCategory(null, randomUUID(), null, name),
        ),
      );
    });

    afterAll(async () => {
      await adapter.deleteMany(
        new DeleteManyProductCategoryCommand({ ids, storeId }),
      );
    });

    describe.each<[string, string, string[]]>([
      ['a short name in another case', 'tv', ['TV']],
      ['a wildcard', '%', ['%']],
      ['a name with a symbol', 'c#', ['C#']],
      ['a part of a name', 'stands', []],
    ])(
      'when searched by the exact name, having %s',
      (_: string, nameFixture: string, expectedNames: string[]) => {
        let names: string[];

        beforeAll(async () => {
          const categories: ProductCategory[] = await adapter.findMany(
            new ProductCategoryFindQuery({
              filters: { name: nameFixture, storeIds: [storeId] },
            }),
          );

          names = categories.map(({ name }: ProductCategory): string => name);
        });

        it('should find only the categories with that whole name', () => {
          expect(names).toStrictEqual(expectedNames);
        });
      },
    );
  });

  describe('having a handle another category of the store has', () => {
    describe('when a category is created', () => {
      let thrown: unknown;

      beforeAll(async () => {
        await createCategory(null, 'clothing');

        thrown = await catchError(async () => createCategory(null, 'clothing'));
      });

      it('should throw a ProductCategoryHandleAlreadyUsedError', () => {
        expect(ProductCategoryHandleAlreadyUsedError.is(thrown)).toBe(true);
      });
    });
  });

  describe('having a category with a tax class', () => {
    describe('when the reference to the tax class is removed', () => {
      let result: ProductCategory | null;

      beforeAll(async () => {
        const taxClassId: string = randomUUID();
        const taxClassEntityRefPersistencePrismaAdapter: TaxClassEntityRefPersistencePrismaAdapter =
          new TaxClassEntityRefPersistencePrismaAdapter(prismaClient);

        await taxClassEntityRefPersistencePrismaAdapter.add([taxClassId]);

        const id: string = await createCategory(null, randomUUID(), taxClassId);

        await taxClassEntityRefPersistencePrismaAdapter.remove([taxClassId]);

        result = await adapter.findOne(
          new ProductCategoryFindQuery({ filters: { ids: [id] } }),
        );
      });

      it('should keep the category without a tax class', () => {
        expect(result).toStrictEqual(
          expect.objectContaining({ taxClassId: null }),
        );
      });
    });
  });

  describe('having a tax class without a reference', () => {
    describe('when a category is created', () => {
      let thrown: unknown;

      beforeAll(async () => {
        thrown = await catchError(async () =>
          createCategory(null, randomUUID(), randomUUID()),
        );
      });

      it('should throw a TaxClassNotFoundError', () => {
        expect(TaxClassNotFoundError.is(thrown)).toBe(true);
      });
    });
  });

  describe('having a parent that does not exist', () => {
    describe('when a category is created', () => {
      let thrown: unknown;

      beforeAll(async () => {
        thrown = await catchError(async () => createCategory(randomUUID()));
      });

      it('should throw a ProductCategoryNotFoundError', () => {
        expect(ProductCategoryNotFoundError.is(thrown)).toBe(true);
      });
    });
  });
});

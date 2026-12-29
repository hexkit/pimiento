import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';

import { type PrismaClient } from '../../../../generated/prisma/client.js';
import { buildPrismaClientFixture } from '../../../../prisma/adapter/fixtures/buildPrismaClientFixture.js';
import { TaxRuleRowFixture } from '../../../../prisma/adapter/fixtures/TaxRuleRowFixture.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { CreateManyTaxClassCommand } from '../../../application/models/CreateManyTaxClassCommand.js';
import { type CreateTaxClassCommand } from '../../../application/models/CreateTaxClassCommand.js';
import { DeleteManyTaxClassCommand } from '../../../application/models/DeleteManyTaxClassCommand.js';
import { TaxClassFindQuery } from '../../../application/models/TaxClassFindQuery.js';
import { TaxClassInUseError } from '../../../application/models/TaxClassInUseError.js';
import { TaxClassNameAlreadyUsedError } from '../../../application/models/TaxClassNameAlreadyUsedError.js';
import { TaxClassNotFoundError } from '../../../application/models/TaxClassNotFoundError.js';
import { UpdateTaxClassCommand } from '../../../application/models/UpdateTaxClassCommand.js';
import { type TaxClass } from '../../../domain/models/TaxClass.js';
import { TaxClassPersistencePrismaAdapter } from './TaxClassPersistencePrismaAdapter.js';

describe(TaxClassPersistencePrismaAdapter, () => {
  let anotherStoreIdFixture: string;
  let prismaClient: PrismaClient;
  let storeIdFixture: string;
  let taxClassPersistencePrismaAdapter: TaxClassPersistencePrismaAdapter;

  async function createTaxClass(
    storeId: string,
    name: string,
  ): Promise<string> {
    const id: string = randomUUID();

    await taxClassPersistencePrismaAdapter.createMany(
      new CreateManyTaxClassCommand({ storeId, taxClasses: [{ id, name }] }),
    );

    return id;
  }

  beforeAll(async () => {
    prismaClient = buildPrismaClientFixture();
    taxClassPersistencePrismaAdapter = new TaxClassPersistencePrismaAdapter(
      prismaClient,
    );
    storeIdFixture = randomUUID();
    anotherStoreIdFixture = randomUUID();

    await prismaClient.storeEntityRef.createMany({
      data: [{ id: storeIdFixture }, { id: anotherStoreIdFixture }],
    });
  });

  afterAll(async () => {
    await prismaClient.storeEntityRef.deleteMany({
      where: { id: { in: [storeIdFixture, anotherStoreIdFixture] } },
    });
    await prismaClient.$disconnect();
  });

  describe('.createMany', () => {
    describe('having two tax classes', () => {
      describe('when called', () => {
        let idsFixture: string[];
        let result: unknown;

        beforeAll(async () => {
          idsFixture = [randomUUID(), randomUUID()];

          await taxClassPersistencePrismaAdapter.createMany(
            new CreateManyTaxClassCommand({
              storeId: storeIdFixture,
              taxClasses: idsFixture.map(
                (id: string, index: number): CreateTaxClassCommand => ({
                  id,
                  name: `create ${String(index)}`,
                }),
              ),
            }),
          );

          result = await taxClassPersistencePrismaAdapter.findMany(
            new TaxClassFindQuery({ filters: { ids: idsFixture } }),
          );
        });

        it('should create them', () => {
          expect(result).toStrictEqual(
            idsFixture.map((id: string, index: number): unknown => ({
              createdAt: expect.any(Date),
              id,
              name: `create ${String(index)}`,
              storeId: storeIdFixture,
              updatedAt: expect.any(Date),
            })),
          );
        });
      });
    });

    describe('having a name that is used', () => {
      describe('when called for the same store', () => {
        let thrown: unknown;

        beforeAll(async () => {
          await createTaxClass(storeIdFixture, 'used');

          try {
            await createTaxClass(storeIdFixture, 'used');
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw a TaxClassNameAlreadyUsedError', () => {
          expect(TaxClassNameAlreadyUsedError.is(thrown)).toBe(true);
        });
      });

      describe('when called for another store', () => {
        let result: unknown;

        beforeAll(async () => {
          await createTaxClass(storeIdFixture, 'used elsewhere');

          result = await createTaxClass(
            anotherStoreIdFixture,
            'used elsewhere',
          );
        });

        it('should create it', () => {
          expect(result).toStrictEqual(expect.any(String));
        });
      });
    });

    describe('having an unknown store', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await createTaxClass(randomUUID(), 'unknown store');
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw a StoreNotFoundError', () => {
          expect(StoreNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.findMany', () => {
    describe('having a page', () => {
      describe('when called', () => {
        let result: unknown;
        let taxClassIdFixture: string;

        beforeAll(async () => {
          const storeId: string = randomUUID();

          await prismaClient.storeEntityRef.create({ data: { id: storeId } });
          await createTaxClass(storeId, 'a');
          taxClassIdFixture = await createTaxClass(storeId, 'b');

          result = (
            await taxClassPersistencePrismaAdapter.findMany(
              new TaxClassFindQuery({
                filters: { storeIds: [storeId] },
                pagination: { page: 2, pageSize: 1 },
              }),
            )
          ).map((taxClass: TaxClass): string => taxClass.id);

          await prismaClient.storeEntityRef.delete({ where: { id: storeId } });
        });

        it('should return the tax classes of the page, by name', () => {
          expect(result).toStrictEqual([taxClassIdFixture]);
        });
      });
    });

    describe.each<[string, string, string[]]>([
      [
        'a part of two names in another letter case',
        'OOK',
        ['Books', 'Notebooks'],
      ],
      ['a LIKE wildcard that no name contains', 'B%s', []],
      ['a LIKE wildcard that a name contains', '5% o', ['5% off']],
    ])(
      'having %s',
      (_: string, nameLikeFixture: string, expected: string[]) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            const storeId: string = randomUUID();
            const anotherStoreId: string = randomUUID();

            await prismaClient.storeEntityRef.createMany({
              data: [{ id: storeId }, { id: anotherStoreId }],
            });

            for (const name of ['Notebooks', 'Books', 'Clothing', '5% off']) {
              await createTaxClass(storeId, name);
            }

            await createTaxClass(anotherStoreId, 'Books');

            result = (
              await taxClassPersistencePrismaAdapter.findMany(
                new TaxClassFindQuery({
                  filters: { nameLike: nameLikeFixture, storeIds: [storeId] },
                }),
              )
            ).map((taxClass: TaxClass): string => taxClass.name);

            await prismaClient.storeEntityRef.deleteMany({
              where: { id: { in: [storeId, anotherStoreId] } },
            });
          });

          it('should return the matches of the store, by name', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });

  describe('.findOne', () => {
    describe('having an unknown id', () => {
      describe('when called', () => {
        it('should return null', async () => {
          await expect(
            taxClassPersistencePrismaAdapter.findOne(
              new TaxClassFindQuery({ filters: { ids: [randomUUID()] } }),
            ),
          ).resolves.toBeNull();
        });
      });
    });
  });

  describe('.update', () => {
    describe('having a new name', () => {
      describe('when called', () => {
        let result: TaxClass | null;

        beforeAll(async () => {
          const id: string = await createTaxClass(storeIdFixture, 'before');

          await taxClassPersistencePrismaAdapter.update(
            new UpdateTaxClassCommand({
              id,
              name: 'after',
              storeId: storeIdFixture,
            }),
          );

          result = await taxClassPersistencePrismaAdapter.findOne(
            new TaxClassFindQuery({ filters: { ids: [id] } }),
          );
        });

        it('should change the name', () => {
          expect(result?.name).toBe('after');
        });
      });
    });

    describe('having another store', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          const id: string = await createTaxClass(storeIdFixture, 'foreign');

          try {
            await taxClassPersistencePrismaAdapter.update(
              new UpdateTaxClassCommand({
                id,
                name: 'stolen',
                storeId: anotherStoreIdFixture,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw a TaxClassNotFoundError', () => {
          expect(TaxClassNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having a tax class nothing uses', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          const id: string = await createTaxClass(storeIdFixture, 'unused');

          await taxClassPersistencePrismaAdapter.deleteMany(
            new DeleteManyTaxClassCommand({
              ids: [id],
              storeId: storeIdFixture,
            }),
          );

          result = await taxClassPersistencePrismaAdapter.findOne(
            new TaxClassFindQuery({ filters: { ids: [id] } }),
          );
        });

        it('should delete it', () => {
          expect(result).toBeNull();
        });
      });
    });

    describe('having a tax class that a tax rule uses', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          const id: string = await createTaxClass(storeIdFixture, 'ruled');

          await new TaxRuleRowFixture(prismaClient).create(storeIdFixture, {
            taxClassId: id,
          });

          try {
            await taxClassPersistencePrismaAdapter.deleteMany(
              new DeleteManyTaxClassCommand({
                ids: [id],
                storeId: storeIdFixture,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw a TaxClassInUseError', () => {
          expect(TaxClassInUseError.is(thrown)).toBe(true);
        });
      });
    });
  });
});

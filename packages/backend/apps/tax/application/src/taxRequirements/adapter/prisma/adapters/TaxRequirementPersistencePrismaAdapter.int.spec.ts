import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';

import { type PrismaClient } from '../../../../generated/prisma/client.js';
import { buildPrismaClientFixture } from '../../../../prisma/adapter/fixtures/buildPrismaClientFixture.js';
import { TaxRuleRowFixture } from '../../../../prisma/adapter/fixtures/TaxRuleRowFixture.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { TaxRequirementCommandFixtures } from '../../../application/fixtures/TaxRequirementCommandFixtures.js';
import { CreateManyTaxRequirementCommand } from '../../../application/models/CreateManyTaxRequirementCommand.js';
import { type CreateTaxRequirementCommand } from '../../../application/models/CreateTaxRequirementCommand.js';
import { DeleteManyTaxRequirementCommand } from '../../../application/models/DeleteManyTaxRequirementCommand.js';
import { TaxRequirementFindQuery } from '../../../application/models/TaxRequirementFindQuery.js';
import { TaxRequirementInUseError } from '../../../application/models/TaxRequirementInUseError.js';
import { TaxRequirementNotFoundError } from '../../../application/models/TaxRequirementNotFoundError.js';
import { type TaxRequirement } from '../../../domain/models/TaxRequirement.js';
import { TaxRequirementPersistencePrismaAdapter } from './TaxRequirementPersistencePrismaAdapter.js';

describe(TaxRequirementPersistencePrismaAdapter, () => {
  let prismaClient: PrismaClient;
  let storeIdFixture: string;
  let taxRequirementPersistencePrismaAdapter: TaxRequirementPersistencePrismaAdapter;

  async function createTaxRequirement(name: string): Promise<string> {
    const id: string = randomUUID();

    await taxRequirementPersistencePrismaAdapter.createMany(
      new CreateManyTaxRequirementCommand({
        storeId: storeIdFixture,
        taxRequirements: [
          { ...TaxRequirementCommandFixtures.anyToCreate, id, name },
        ],
      }),
    );

    return id;
  }

  async function findTaxRequirement(
    id: string,
  ): Promise<TaxRequirement | null> {
    return taxRequirementPersistencePrismaAdapter.findOne(
      new TaxRequirementFindQuery({ filters: { ids: [id] } }),
    );
  }

  beforeAll(async () => {
    prismaClient = buildPrismaClientFixture();
    taxRequirementPersistencePrismaAdapter =
      new TaxRequirementPersistencePrismaAdapter(prismaClient);
    storeIdFixture = randomUUID();

    await prismaClient.storeEntityRef.create({ data: { id: storeIdFixture } });
  });

  afterAll(async () => {
    await prismaClient.storeEntityRef.delete({
      where: { id: storeIdFixture },
    });
    await prismaClient.$disconnect();
  });

  describe('.createMany', () => {
    describe('having two tax requirements', () => {
      describe('when called', () => {
        let idsFixture: string[];
        let result: unknown;

        beforeAll(async () => {
          idsFixture = [randomUUID(), randomUUID()];

          await taxRequirementPersistencePrismaAdapter.createMany(
            new CreateManyTaxRequirementCommand({
              storeId: storeIdFixture,
              taxRequirements: idsFixture.map(
                (id: string, index: number): CreateTaxRequirementCommand => ({
                  ...TaxRequirementCommandFixtures.anyToCreate,
                  id,
                  name: `create ${String(index)}`,
                }),
              ),
            }),
          );

          result = await taxRequirementPersistencePrismaAdapter.findMany(
            new TaxRequirementFindQuery({ filters: { ids: idsFixture } }),
          );
        });

        it('should create them', () => {
          expect(result).toStrictEqual(
            idsFixture.map((id: string, index: number): unknown => ({
              ...TaxRequirementCommandFixtures.anyToCreate,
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

    describe('having an unknown store', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await taxRequirementPersistencePrismaAdapter.createMany(
              new CreateManyTaxRequirementCommand({
                storeId: randomUUID(),
                taxRequirements: [
                  {
                    ...TaxRequirementCommandFixtures.anyToCreate,
                    id: randomUUID(),
                  },
                ],
              }),
            );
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
    describe('having a page of a store', () => {
      describe('when called', () => {
        let result: unknown;
        let secondIdFixture: string;

        beforeAll(async () => {
          await createTaxRequirement('0 first');
          secondIdFixture = await createTaxRequirement('0 second');

          result = (
            await taxRequirementPersistencePrismaAdapter.findMany(
              new TaxRequirementFindQuery({
                filters: { storeIds: [storeIdFixture] },
                pagination: { page: 2, pageSize: 1 },
              }),
            )
          ).map((taxRequirement: TaxRequirement): string => taxRequirement.id);
        });

        it('should return the tax requirements of the page, by name', () => {
          expect(result).toStrictEqual([secondIdFixture]);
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
            const ids: string[] = [];

            for (const name of ['Notebooks', 'Books', 'Clothing', '5% off']) {
              ids.push(await createTaxRequirement(name));
            }

            result = (
              await taxRequirementPersistencePrismaAdapter.findMany(
                new TaxRequirementFindQuery({
                  filters: { ids, nameLike: nameLikeFixture },
                }),
              )
            ).map(
              (taxRequirement: TaxRequirement): string => taxRequirement.name,
            );
          });

          it('should return the matches, by name', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });

  describe('.update', () => {
    describe('having every property', () => {
      describe('when called', () => {
        let result: TaxRequirement | null;

        beforeAll(async () => {
          const id: string = await createTaxRequirement('update');

          await taxRequirementPersistencePrismaAdapter.update(
            TaxRequirementCommandFixtures.buildUpdate({
              id,
              storeId: storeIdFixture,
            }),
          );

          result = await findTaxRequirement(id);
        });

        it('should replace them', () => {
          expect(result).toMatchObject({
            name: TaxRequirementCommandFixtures.anyUpdate.name,
            steps: TaxRequirementCommandFixtures.anyUpdate.steps,
          });
        });
      });
    });

    describe('having only a name', () => {
      describe('when called', () => {
        let result: TaxRequirement | null;

        beforeAll(async () => {
          const id: string = await createTaxRequirement('update name');

          await taxRequirementPersistencePrismaAdapter.update(
            TaxRequirementCommandFixtures.buildUpdate({
              id,
              steps: undefined,
              storeId: storeIdFixture,
            }),
          );

          result = await findTaxRequirement(id);
        });

        it('should keep the steps', () => {
          expect(result).toMatchObject({
            name: TaxRequirementCommandFixtures.anyUpdate.name,
            steps: TaxRequirementCommandFixtures.anyToCreate.steps,
          });
        });
      });
    });

    describe('having another store', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          const id: string = await createTaxRequirement('foreign');

          try {
            await taxRequirementPersistencePrismaAdapter.update(
              TaxRequirementCommandFixtures.buildUpdate({
                id,
                storeId: randomUUID(),
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw a TaxRequirementNotFoundError', () => {
          expect(TaxRequirementNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having a tax requirement nothing uses', () => {
      describe('when called', () => {
        let result: TaxRequirement | null;

        beforeAll(async () => {
          const id: string = await createTaxRequirement('unused');

          await taxRequirementPersistencePrismaAdapter.deleteMany(
            new DeleteManyTaxRequirementCommand({
              ids: [id],
              storeId: storeIdFixture,
            }),
          );

          result = await findTaxRequirement(id);
        });

        it('should delete it', () => {
          expect(result).toBeNull();
        });
      });
    });

    describe('having a tax requirement that a tax rule uses and another one', () => {
      describe('when called', () => {
        let idsFixture: string[];
        let result: (TaxRequirement | null)[];
        let thrown: unknown;

        beforeAll(async () => {
          idsFixture = [
            await createTaxRequirement('ruled'),
            await createTaxRequirement('free'),
          ];

          await new TaxRuleRowFixture(prismaClient).create(storeIdFixture, {
            taxRequirementId: idsFixture[0] as string,
          });

          try {
            await taxRequirementPersistencePrismaAdapter.deleteMany(
              new DeleteManyTaxRequirementCommand({
                ids: idsFixture,
                storeId: storeIdFixture,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }

          result = await Promise.all(idsFixture.map(findTaxRequirement));
        });

        it('should throw a TaxRequirementInUseError', () => {
          expect(TaxRequirementInUseError.is(thrown)).toBe(true);
        });

        it('should delete none', () => {
          expect(result).not.toContain(null);
        });
      });
    });
  });
});

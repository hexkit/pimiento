import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';

import {
  type Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { buildPrismaClientFixture } from '../../../../prisma/adapter/fixtures/buildPrismaClientFixture.js';
import { StoreNotFoundError } from '../../../../storeEntityRefs/application/models/StoreNotFoundError.js';
import { TaxConditionFixtures } from '../../../../taxConditions/domain/fixtures/TaxConditionFixtures.js';
import { type TaxCondition } from '../../../../taxConditions/domain/models/TaxCondition.js';
import { TaxZoneNotFoundError } from '../../../../taxZones/application/models/TaxZoneNotFoundError.js';
import { TaxCommandFixtures } from '../../../application/fixtures/TaxCommandFixtures.js';
import { TaxFixtures } from '../../../application/fixtures/TaxFixtures.js';
import { CreateManyTaxCommand } from '../../../application/models/CreateManyTaxCommand.js';
import { DeleteManyTaxCommand } from '../../../application/models/DeleteManyTaxCommand.js';
import { TaxFindQuery } from '../../../application/models/TaxFindQuery.js';
import { TaxInUseError } from '../../../application/models/TaxInUseError.js';
import { TaxNotFoundError } from '../../../application/models/TaxNotFoundError.js';
import { type TaxToCreate } from '../../../application/models/TaxToCreate.js';
import { UpdateTaxCommand } from '../../../application/models/UpdateTaxCommand.js';
import { type Tax } from '../../../domain/models/Tax.js';
import { type TaxRelation } from '../../../domain/models/TaxRelation.js';
import { TaxRelationCycleError } from '../../../domain/models/TaxRelationCycleError.js';
import { TaxRelationKind } from '../../../domain/models/TaxRelationKind.js';
import { TaxPersistencePrismaAdapter } from './TaxPersistencePrismaAdapter.js';

describe(TaxPersistencePrismaAdapter, () => {
  let anotherTaxZoneIdFixture: string;
  let prismaClient: PrismaClient;
  let storeIdFixture: string;
  let taxPersistencePrismaAdapter: TaxPersistencePrismaAdapter;
  let taxZoneIdFixture: string;

  function buildRelation(
    relatedTaxId: string,
    conditions: TaxCondition[] = [],
  ): TaxRelation {
    return { conditions, kind: TaxRelationKind.baseIncludes, relatedTaxId };
  }

  async function createTax(
    name: string,
    properties: Partial<TaxToCreate> = {},
  ): Promise<string> {
    const id: string = randomUUID();

    await taxPersistencePrismaAdapter.createMany(
      new CreateManyTaxCommand({
        storeId: storeIdFixture,
        taxes: [
          {
            ...TaxCommandFixtures.anyToCreate,
            id,
            name,
            taxZoneId: taxZoneIdFixture,
            ...properties,
          },
        ],
      }),
    );

    return id;
  }

  async function findTax(id: string): Promise<Tax | null> {
    return taxPersistencePrismaAdapter.findOne(
      new TaxFindQuery({ filters: { ids: [id] } }),
    );
  }

  async function replaceRelations(
    id: string,
    relations: TaxRelation[],
  ): Promise<void> {
    await taxPersistencePrismaAdapter.update(
      TaxCommandFixtures.buildUpdate({
        id,
        name: undefined,
        relations,
        storeId: storeIdFixture,
        taxZoneId: undefined,
      }),
    );
  }

  beforeAll(async () => {
    prismaClient = buildPrismaClientFixture();
    taxPersistencePrismaAdapter = new TaxPersistencePrismaAdapter(prismaClient);
    storeIdFixture = randomUUID();
    taxZoneIdFixture = randomUUID();
    anotherTaxZoneIdFixture = randomUUID();

    await prismaClient.storeEntityRef.create({ data: { id: storeIdFixture } });
    await prismaClient.taxZone.createMany({
      data: [taxZoneIdFixture, anotherTaxZoneIdFixture].map(
        (id: string): Prisma.TaxZoneCreateManyInput => ({
          id,
          name: 'zone',
          store_id: storeIdFixture,
        }),
      ),
    });
  });

  afterAll(async () => {
    await prismaClient.storeEntityRef.delete({
      where: { id: storeIdFixture },
    });
    await prismaClient.$disconnect();
  });

  describe('.createMany', () => {
    describe('having a tax with a conditional relation', () => {
      describe('when called', () => {
        let idFixture: string;
        let relationFixture: TaxRelation;
        let result: unknown;

        beforeAll(async () => {
          relationFixture = buildRelation(await createTax('related'), [
            TaxConditionFixtures.withTypeOrderAmount,
            {
              ...TaxConditionFixtures.withTypePlace,
              taxZoneIds: [anotherTaxZoneIdFixture],
            },
          ]);
          idFixture = await createTax('with relation', {
            relations: [relationFixture],
          });

          result = await findTax(idFixture);
        });

        it('should create it', () => {
          expect(result).toStrictEqual({
            ...TaxFixtures.any,
            createdAt: expect.any(Date),
            id: idFixture,
            name: 'with relation',
            relations: [relationFixture],
            storeId: storeIdFixture,
            taxZoneId: taxZoneIdFixture,
            updatedAt: expect.any(Date),
          });
        });
      });
    });

    describe.each<
      [string, () => Partial<TaxToCreate>, (error: unknown) => boolean]
    >([
      [
        'an unknown tax zone',
        (): Partial<TaxToCreate> => ({ taxZoneId: randomUUID() }),
        TaxZoneNotFoundError.is,
      ],
      [
        'a relation to an unknown tax',
        (): Partial<TaxToCreate> => ({
          relations: [buildRelation(randomUUID())],
        }),
        TaxNotFoundError.is,
      ],
    ])(
      'having %s',
      (
        _: string,
        buildProperties: () => Partial<TaxToCreate>,
        isExpectedError: (error: unknown) => boolean,
      ) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await createTax('refused', buildProperties());
            } catch (error: unknown) {
              thrown = error;
            }
          });

          it('should throw the expected error', () => {
            expect(isExpectedError(thrown)).toBe(true);
          });
        });
      },
    );

    describe('having a condition with an unknown tax zone', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          const relatedTaxId: string = await createTax('related to unknown');

          try {
            await createTax('refused', {
              relations: [
                buildRelation(relatedTaxId, [
                  {
                    ...TaxConditionFixtures.withTypePlace,
                    taxZoneIds: [randomUUID()],
                  },
                ]),
              ],
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw a TaxZoneNotFoundError', () => {
          expect(TaxZoneNotFoundError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having an unknown store', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await taxPersistencePrismaAdapter.createMany(
              new CreateManyTaxCommand({
                storeId: randomUUID(),
                taxes: [
                  {
                    ...TaxCommandFixtures.anyToCreate,
                    id: randomUUID(),
                    taxZoneId: taxZoneIdFixture,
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
    describe('having a tax zone id and a page', () => {
      describe('when called', () => {
        let result: unknown;
        let secondIdFixture: string;

        beforeAll(async () => {
          const taxZoneId: string = randomUUID();

          await prismaClient.taxZone.create({
            data: { id: taxZoneId, name: 'find', store_id: storeIdFixture },
          });
          await createTax('first', { taxZoneId });
          secondIdFixture = await createTax('second', { taxZoneId });

          result = (
            await taxPersistencePrismaAdapter.findMany(
              new TaxFindQuery({
                filters: { taxZoneIds: [taxZoneId] },
                pagination: { page: 2, pageSize: 1 },
              }),
            )
          ).map((tax: Tax): string => tax.id);
        });

        it('should return the taxes of the page, by name', () => {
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
              ids.push(await createTax(name));
            }

            result = (
              await taxPersistencePrismaAdapter.findMany(
                new TaxFindQuery({
                  filters: { ids, nameLike: nameLikeFixture },
                }),
              )
            ).map((tax: Tax): string => tax.name);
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
        let relatedTaxIdFixture: string;
        let result: unknown;

        beforeAll(async () => {
          const id: string = await createTax('update');

          relatedTaxIdFixture = await createTax('update related');

          await taxPersistencePrismaAdapter.update(
            TaxCommandFixtures.buildUpdate({
              id,
              relations: [buildRelation(relatedTaxIdFixture)],
              storeId: storeIdFixture,
              taxZoneId: anotherTaxZoneIdFixture,
            }),
          );

          result = await findTax(id);
        });

        it('should replace them', () => {
          expect(result).toMatchObject({
            effect: TaxCommandFixtures.anyUpdate.effect,
            isNeverIncluded: true,
            name: TaxCommandFixtures.anyUpdate.name,
            place: TaxCommandFixtures.anyUpdate.place,
            relations: [buildRelation(relatedTaxIdFixture)],
            rounding: TaxCommandFixtures.anyUpdate.rounding,
            taxZoneId: anotherTaxZoneIdFixture,
          });
        });
      });
    });

    describe('having only a name', () => {
      describe('when called', () => {
        let relationsFixture: TaxRelation[];
        let result: unknown;

        beforeAll(async () => {
          relationsFixture = [buildRelation(await createTax('rename related'))];

          const id: string = await createTax('rename', {
            relations: relationsFixture,
          });

          await taxPersistencePrismaAdapter.update(
            new UpdateTaxCommand({
              effect: undefined,
              id,
              isNeverIncluded: undefined,
              name: 'renamed',
              place: undefined,
              relations: undefined,
              rounding: undefined,
              storeId: storeIdFixture,
              taxZoneId: undefined,
            }),
          );

          result = await findTax(id);
        });

        it('should keep everything else', () => {
          expect(result).toMatchObject({
            effect: TaxFixtures.any.effect,
            name: 'renamed',
            relations: relationsFixture,
            rounding: TaxFixtures.any.rounding,
            taxZoneId: taxZoneIdFixture,
          });
        });
      });
    });

    describe('having an unknown id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await replaceRelations(randomUUID(), []);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw a TaxNotFoundError', () => {
          expect(TaxNotFoundError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having a relation that closes a cycle', () => {
      describe('when called', () => {
        let result: Tax | null;
        let thrown: unknown;

        beforeAll(async () => {
          const firstId: string = await createTax('cycle first');
          const secondId: string = await createTax('cycle second', {
            relations: [buildRelation(firstId)],
          });

          try {
            await replaceRelations(firstId, [buildRelation(secondId)]);
          } catch (error: unknown) {
            thrown = error;
          }

          result = await findTax(firstId);
        });

        it('should throw a TaxRelationCycleError', () => {
          expect(TaxRelationCycleError.is(thrown)).toBe(true);
        });

        it('should not change the relations', () => {
          expect(result?.relations).toStrictEqual([]);
        });
      });
    });

    describe('having two halves of a cycle', () => {
      describe('when called at the same time', () => {
        let rejections: unknown[];
        let storedRelations: number;

        beforeAll(async () => {
          const firstId: string = await createTax('race first');
          const secondId: string = await createTax('race second');

          rejections = (
            await Promise.allSettled([
              replaceRelations(firstId, [buildRelation(secondId)]),
              replaceRelations(secondId, [buildRelation(firstId)]),
            ])
          ).flatMap((result: PromiseSettledResult<void>): unknown[] =>
            result.status === 'rejected' ? [result.reason] : [],
          );

          storedRelations = await prismaClient.taxRelation.count({
            where: { tax_id: { in: [firstId, secondId] } },
          });
        });

        it('should refuse one with a TaxRelationCycleError', () => {
          expect(rejections.map(TaxRelationCycleError.is)).toStrictEqual([
            true,
          ]);
        });

        it('should store the other', () => {
          expect(storedRelations).toBe(1);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having a tax that another one is related to', () => {
      let idFixture: string;
      let relatedTaxIdFixture: string;

      beforeAll(async () => {
        relatedTaxIdFixture = await createTax('delete related');
        idFixture = await createTax('delete', {
          relations: [buildRelation(relatedTaxIdFixture)],
        });
      });

      describe('when called without the other', () => {
        let result: unknown;
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await taxPersistencePrismaAdapter.deleteMany(
              new DeleteManyTaxCommand({
                ids: [relatedTaxIdFixture],
                storeId: storeIdFixture,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }

          result = await findTax(relatedTaxIdFixture);
        });

        it('should throw a TaxInUseError', () => {
          expect(TaxInUseError.is(thrown)).toBe(true);
        });

        it('should keep the tax', () => {
          expect(result).not.toBeNull();
        });
      });

      describe('when called with both', () => {
        let result: unknown;

        beforeAll(async () => {
          await taxPersistencePrismaAdapter.deleteMany(
            new DeleteManyTaxCommand({
              ids: [relatedTaxIdFixture, idFixture],
              storeId: storeIdFixture,
            }),
          );

          result = await Promise.all(
            [relatedTaxIdFixture, idFixture].map(findTax),
          );
        });

        it('should delete them', () => {
          expect(result).toStrictEqual([null, null]);
        });
      });
    });
  });
});

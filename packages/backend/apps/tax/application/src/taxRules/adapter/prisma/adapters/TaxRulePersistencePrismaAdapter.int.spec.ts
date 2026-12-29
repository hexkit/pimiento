import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';

import {
  type Prisma,
  type PrismaClient,
} from '../../../../generated/prisma/client.js';
import { buildPrismaClientFixture } from '../../../../prisma/adapter/fixtures/buildPrismaClientFixture.js';
import { TaxClassNotFoundError } from '../../../../taxClasses/application/models/TaxClassNotFoundError.js';
import { TaxConditionFixtures } from '../../../../taxConditions/domain/fixtures/TaxConditionFixtures.js';
import { TaxPersistencePrismaAdapter } from '../../../../taxes/adapter/prisma/adapters/TaxPersistencePrismaAdapter.js';
import { TaxCommandFixtures } from '../../../../taxes/application/fixtures/TaxCommandFixtures.js';
import { CreateManyTaxCommand } from '../../../../taxes/application/models/CreateManyTaxCommand.js';
import { TaxNotFoundError } from '../../../../taxes/application/models/TaxNotFoundError.js';
import { TaxRequirementNotFoundError } from '../../../../taxRequirements/application/models/TaxRequirementNotFoundError.js';
import { TaxZoneNotFoundError } from '../../../../taxZones/application/models/TaxZoneNotFoundError.js';
import { TaxRuleCommandFixtures } from '../../../application/fixtures/TaxRuleCommandFixtures.js';
import { TaxRuleFixtures } from '../../../application/fixtures/TaxRuleFixtures.js';
import { CreateManyTaxRuleCommand } from '../../../application/models/CreateManyTaxRuleCommand.js';
import { DeleteManyTaxRuleCommand } from '../../../application/models/DeleteManyTaxRuleCommand.js';
import { TaxRuleFindQuery } from '../../../application/models/TaxRuleFindQuery.js';
import { TaxRuleNotFoundError } from '../../../application/models/TaxRuleNotFoundError.js';
import { TaxRuleRankAlreadyUsedError } from '../../../application/models/TaxRuleRankAlreadyUsedError.js';
import { type TaxRuleToCreate } from '../../../application/models/TaxRuleToCreate.js';
import { type UpdateTaxRuleCommand } from '../../../application/models/UpdateTaxRuleCommand.js';
import { TaxTreatmentFixtures } from '../../../domain/fixtures/TaxTreatmentFixtures.js';
import { type TaxRule } from '../../../domain/models/TaxRule.js';
import { type TaxRuleMatch } from '../../../domain/models/TaxRuleMatch.js';
import { TaxRulePersistencePrismaAdapter } from './TaxRulePersistencePrismaAdapter.js';

describe(TaxRulePersistencePrismaAdapter, () => {
  let matchFixture: TaxRuleMatch;
  let prismaClient: PrismaClient;
  let storeIdFixture: string;
  let taxIdFixture: string;
  let taxRulePersistencePrismaAdapter: TaxRulePersistencePrismaAdapter;

  async function createTax(): Promise<string> {
    const id: string = randomUUID();
    const taxZoneId: string = randomUUID();

    await prismaClient.taxZone.create({
      data: { id: taxZoneId, name: 'zone', store_id: storeIdFixture },
    });
    await new TaxPersistencePrismaAdapter(prismaClient).createMany(
      new CreateManyTaxCommand({
        storeId: storeIdFixture,
        taxes: [{ ...TaxCommandFixtures.anyToCreate, id, taxZoneId }],
      }),
    );

    return id;
  }

  async function createTaxRule(
    properties: Partial<TaxRuleToCreate>,
  ): Promise<string> {
    const id: string = randomUUID();

    await taxRulePersistencePrismaAdapter.createMany(
      new CreateManyTaxRuleCommand({
        storeId: storeIdFixture,
        taxRules: [
          {
            ...TaxRuleCommandFixtures.anotherToCreate,
            id,
            taxId: taxIdFixture,
            ...properties,
          },
        ],
      }),
    );

    return id;
  }

  async function findTaxRule(id: string): Promise<TaxRule | null> {
    return taxRulePersistencePrismaAdapter.findOne(
      new TaxRuleFindQuery({ filters: { ids: [id] } }),
    );
  }

  beforeAll(async () => {
    prismaClient = buildPrismaClientFixture();
    taxRulePersistencePrismaAdapter = new TaxRulePersistencePrismaAdapter(
      prismaClient,
    );
    storeIdFixture = randomUUID();

    const taxClassIds: string[] = [randomUUID(), randomUUID()];
    const taxRequirementId: string = randomUUID();
    const taxZoneId: string = randomUUID();

    await prismaClient.storeEntityRef.create({ data: { id: storeIdFixture } });
    await prismaClient.taxClass.createMany({
      data: taxClassIds.map((id: string): Prisma.TaxClassCreateManyInput => ({
        id,
        name: id,
        store_id: storeIdFixture,
      })),
    });
    await prismaClient.taxRequirement.create({
      data: {
        id: taxRequirementId,
        name: 'requirement',
        scope: 'line',
        store_id: storeIdFixture,
      },
    });
    await prismaClient.taxZone.create({
      data: { id: taxZoneId, name: 'zone', store_id: storeIdFixture },
    });

    matchFixture = {
      conditions: [
        TaxConditionFixtures.withTypeAttribute,
        TaxConditionFixtures.withTypeBuyerKind,
        TaxConditionFixtures.withTypeOrderAmount,
        { ...TaxConditionFixtures.withTypePlace, taxZoneIds: [taxZoneId] },
        TaxConditionFixtures.withTypeSamePlace,
        TaxConditionFixtures.withTypeSupplyKind,
      ],
      taxClassIds,
      taxRequirementIds: [taxRequirementId],
    };
    taxIdFixture = await createTax();
  });

  afterAll(async () => {
    await prismaClient.storeEntityRef.delete({
      where: { id: storeIdFixture },
    });
    await prismaClient.$disconnect();
  });

  describe('.createMany', () => {
    describe('having a tax rule with every kind of condition', () => {
      describe('when called', () => {
        let idFixture: string;
        let result: unknown;

        beforeAll(async () => {
          idFixture = await createTaxRule({
            match: matchFixture,
            rank: 1,
            validity: { from: '2026-08-07', to: '2026-08-10' },
          });

          result = await findTaxRule(idFixture);
        });

        it('should create it', () => {
          expect(result).toStrictEqual({
            ...TaxRuleFixtures.another,
            createdAt: expect.any(Date),
            id: idFixture,
            match: matchFixture,
            rank: 1,
            storeId: storeIdFixture,
            taxId: taxIdFixture,
            updatedAt: expect.any(Date),
            validity: { from: '2026-08-07', to: '2026-08-10' },
          });
        });
      });
    });

    describe('having a rank that another tax rule of the tax has', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          await createTaxRule({ rank: 2 });

          try {
            await createTaxRule({ rank: 2 });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw a TaxRuleRankAlreadyUsedError', () => {
          expect(TaxRuleRankAlreadyUsedError.is(thrown)).toBe(true);
        });
      });
    });

    describe.each<
      [string, () => Partial<TaxRuleToCreate>, (error: unknown) => boolean]
    >([
      [
        'an unknown tax',
        (): Partial<TaxRuleToCreate> => ({ taxId: randomUUID() }),
        TaxNotFoundError.is,
      ],
      [
        'an unknown tax class',
        (): Partial<TaxRuleToCreate> => ({
          match: {
            conditions: [],
            taxClassIds: [randomUUID()],
            taxRequirementIds: [],
          },
        }),
        TaxClassNotFoundError.is,
      ],
      [
        'an unknown tax requirement',
        (): Partial<TaxRuleToCreate> => ({
          match: {
            conditions: [],
            taxClassIds: [],
            taxRequirementIds: [randomUUID()],
          },
        }),
        TaxRequirementNotFoundError.is,
      ],
      [
        'an unknown tax zone',
        (): Partial<TaxRuleToCreate> => ({
          match: {
            conditions: [
              {
                ...TaxConditionFixtures.withTypePlace,
                taxZoneIds: [randomUUID()],
              },
            ],
            taxClassIds: [],
            taxRequirementIds: [],
          },
        }),
        TaxZoneNotFoundError.is,
      ],
    ])(
      'having %s',
      (
        _: string,
        buildProperties: () => Partial<TaxRuleToCreate>,
        isExpectedError: (error: unknown) => boolean,
      ) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await createTaxRule({ rank: 99, ...buildProperties() });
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
  });

  describe('.findMany', () => {
    describe('having a tax id', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          const taxId: string = await createTax();

          await createTaxRule({ rank: 20, taxId });
          await createTaxRule({ rank: 4_294_967_295, taxId });
          await createTaxRule({ rank: 3, taxId });

          result = (
            await taxRulePersistencePrismaAdapter.findMany(
              new TaxRuleFindQuery({ filters: { taxIds: [taxId] } }),
            )
          ).map((taxRule: TaxRule): number => taxRule.rank);
        });

        it('should return its tax rules by rank', () => {
          expect(result).toStrictEqual([3, 20, 4_294_967_295]);
        });
      });
    });
  });

  describe('.update', () => {
    describe('having only a treatment', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          const id: string = await createTaxRule({
            match: matchFixture,
            rank: 5,
          });

          await taxRulePersistencePrismaAdapter.update(
            TaxRuleCommandFixtures.buildUpdate({
              id,
              match: undefined,
              name: undefined,
              rank: undefined,
              storeId: storeIdFixture,
              treatment: TaxTreatmentFixtures.withTypeUntaxed,
              validity: undefined,
            }),
          );

          result = await findTaxRule(id);
        });

        it('should keep everything else', () => {
          expect(result).toMatchObject({
            match: matchFixture,
            name: TaxRuleFixtures.another.name,
            rank: 5,
            treatment: TaxTreatmentFixtures.withTypeUntaxed,
            validity: TaxRuleFixtures.another.validity,
          });
        });
      });
    });

    describe('having every other property', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          const id: string = await createTaxRule({
            match: matchFixture,
            rank: 6,
            validity: { from: null, to: '2026-08-10' },
          });

          await taxRulePersistencePrismaAdapter.update(
            TaxRuleCommandFixtures.buildUpdate({ id, storeId: storeIdFixture }),
          );

          result = await findTaxRule(id);
        });

        it('should replace them', () => {
          expect(result).toMatchObject({
            match: TaxRuleCommandFixtures.anyUpdate.match,
            name: TaxRuleCommandFixtures.anyUpdate.name,
            rank: TaxRuleCommandFixtures.anyUpdate.rank,
            treatment: TaxRuleFixtures.another.treatment,
            validity: TaxRuleCommandFixtures.anyUpdate.validity,
          });
        });
      });
    });

    describe('having the tax of the tax rule', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          const taxId: string = await createTax();
          const id: string = await createTaxRule({ taxId });

          await taxRulePersistencePrismaAdapter.update(
            TaxRuleCommandFixtures.buildUpdate({
              id,
              storeId: storeIdFixture,
              taxId,
            }),
          );

          result = await findTaxRule(id);
        });

        it('should update the tax rule', () => {
          expect(result).toMatchObject({
            name: TaxRuleCommandFixtures.anyUpdate.name,
          });
        });
      });
    });

    describe.each<[string, () => Promise<Partial<UpdateTaxRuleCommand>>]>([
      [
        'an unknown id',
        async (): Promise<Partial<UpdateTaxRuleCommand>> => ({
          id: randomUUID(),
        }),
      ],
      [
        'another tax',
        async (): Promise<Partial<UpdateTaxRuleCommand>> => ({
          id: await createTaxRule({ rank: 8 }),
          taxId: await createTax(),
        }),
      ],
    ])(
      'having %s',
      (
        _: string,
        buildProperties: () => Promise<Partial<UpdateTaxRuleCommand>>,
      ) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            const properties: Partial<UpdateTaxRuleCommand> =
              await buildProperties();

            try {
              await taxRulePersistencePrismaAdapter.update(
                TaxRuleCommandFixtures.buildUpdate({
                  ...properties,
                  storeId: storeIdFixture,
                }),
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          it('should throw a TaxRuleNotFoundError', () => {
            expect(TaxRuleNotFoundError.is(thrown)).toBe(true);
          });
        });
      },
    );
  });

  describe('.deleteMany', () => {
    describe('having a tax rule', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          const id: string = await createTaxRule({
            match: matchFixture,
            rank: 7,
          });

          await taxRulePersistencePrismaAdapter.deleteMany(
            new DeleteManyTaxRuleCommand({
              ids: [id],
              storeId: storeIdFixture,
              taxId: undefined,
            }),
          );

          result = await findTaxRule(id);
        });

        it('should delete it', () => {
          expect(result).toBeNull();
        });
      });
    });

    describe('having a tax rule of the tax and one of another tax', () => {
      describe('when called', () => {
        let anotherIdFixture: string;
        let idFixture: string;
        let result: unknown;

        beforeAll(async () => {
          const taxId: string = await createTax();

          idFixture = await createTaxRule({ taxId });
          anotherIdFixture = await createTaxRule({ rank: 9 });

          await taxRulePersistencePrismaAdapter.deleteMany(
            new DeleteManyTaxRuleCommand({
              ids: [idFixture, anotherIdFixture],
              storeId: storeIdFixture,
              taxId,
            }),
          );

          result = (
            await taxRulePersistencePrismaAdapter.findMany(
              new TaxRuleFindQuery({
                filters: { ids: [idFixture, anotherIdFixture] },
              }),
            )
          ).map((taxRule: TaxRule): string => taxRule.id);
        });

        it('should delete only the one of the tax', () => {
          expect(result).toStrictEqual([anotherIdFixture]);
        });
      });
    });
  });
});

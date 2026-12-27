import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { randomUUID } from 'node:crypto';

import { type PrismaClient } from '../../../../generated/prisma/client.js';
import { buildPrismaClientFixture } from '../../../../prisma/adapter/fixtures/buildPrismaClientFixture.js';
import { CalculateTaxesQueryHandler } from '../../../../taxCalculations/application/handlers/CalculateTaxesQueryHandler.js';
import { CalculateTaxesQuery } from '../../../../taxCalculations/application/models/CalculateTaxesQuery.js';
import { describeTaxTotals } from '../../../../taxCalculations/domain/fixtures/describeTaxTotals.js';
import { TaxableOrderFixtures } from '../../../../taxCalculations/domain/fixtures/TaxableOrderFixtures.js';
import { TaxScheduleFixtures } from '../../../../taxCalculations/domain/fixtures/TaxScheduleFixtures.js';
import { type TaxableOrder } from '../../../../taxCalculations/domain/models/TaxableOrder.js';
import { type TaxCalculation } from '../../../../taxCalculations/domain/models/TaxCalculation.js';
import { type TaxRequirementAnswer } from '../../../../taxCalculations/domain/models/TaxRequirementAnswer.js';
import { TaxClassPersistencePrismaAdapter } from '../../../../taxClasses/adapter/prisma/adapters/TaxClassPersistencePrismaAdapter.js';
import { CreateManyTaxClassCommand } from '../../../../taxClasses/application/models/CreateManyTaxClassCommand.js';
import { type CreateTaxClassCommand } from '../../../../taxClasses/application/models/CreateTaxClassCommand.js';
import { TaxSupplyKind } from '../../../../taxConditions/domain/models/TaxSupplyKind.js';
import { TaxPersistencePrismaAdapter } from '../../../../taxes/adapter/prisma/adapters/TaxPersistencePrismaAdapter.js';
import { TaxCommandFixtures } from '../../../../taxes/application/fixtures/TaxCommandFixtures.js';
import { CreateManyTaxCommand } from '../../../../taxes/application/models/CreateManyTaxCommand.js';
import { type Tax } from '../../../../taxes/domain/models/Tax.js';
import { TaxRequirementPersistencePrismaAdapter } from '../../../../taxRequirements/adapter/prisma/adapters/TaxRequirementPersistencePrismaAdapter.js';
import { TaxRequirementCommandFixtures } from '../../../../taxRequirements/application/fixtures/TaxRequirementCommandFixtures.js';
import { CreateManyTaxRequirementCommand } from '../../../../taxRequirements/application/models/CreateManyTaxRequirementCommand.js';
import { type TaxRequirement } from '../../../../taxRequirements/domain/models/TaxRequirement.js';
import { TaxRulePersistencePrismaAdapter } from '../../../../taxRules/adapter/prisma/adapters/TaxRulePersistencePrismaAdapter.js';
import { CreateManyTaxRuleCommand } from '../../../../taxRules/application/models/CreateManyTaxRuleCommand.js';
import { type CreateTaxRuleCommand } from '../../../../taxRules/application/models/CreateTaxRuleCommand.js';
import { type TaxRuleToCreate } from '../../../../taxRules/application/models/TaxRuleToCreate.js';
import { type TaxRule } from '../../../../taxRules/domain/models/TaxRule.js';
import { type TaxRuleMatch } from '../../../../taxRules/domain/models/TaxRuleMatch.js';
import { TaxTreatmentType } from '../../../../taxRules/domain/models/TaxTreatmentType.js';
import { UntaxedCategory } from '../../../../taxRules/domain/models/UntaxedCategory.js';
import { TaxZonePersistencePrismaAdapter } from '../../../../taxZones/adapter/prisma/adapters/TaxZonePersistencePrismaAdapter.js';
import { TaxZoneCommandFixtures } from '../../../../taxZones/application/fixtures/TaxZoneCommandFixtures.js';
import { CreateManyTaxZoneCommand } from '../../../../taxZones/application/models/CreateManyTaxZoneCommand.js';
import { type TaxZone } from '../../../../taxZones/domain/models/TaxZone.js';
import { type TaxSchedule } from '../../../domain/models/TaxSchedule.js';
import { TaxSchedulePersistencePrismaAdapter } from './TaxSchedulePersistencePrismaAdapter.js';

const RECOGNITION_ID_FIXTURE: string = randomUUID();
const STORE_ID_FIXTURE: string = randomUUID();
const TAX_CLASS_ID_FIXTURES: Record<'books' | 'shipping' | 'vehicles', string> =
  { books: randomUUID(), shipping: randomUUID(), vehicles: randomUUID() };
const TAX_ID_FIXTURE: string = randomUUID();
const TAX_ZONE_ID_FIXTURE: string = randomUUID();

function buildTaxRuleToCreate(
  name: string,
  rank: number,
  properties: Partial<TaxRuleToCreate>,
): CreateTaxRuleCommand {
  return {
    id: randomUUID(),
    match: { conditions: [], taxClassIds: [], taxRequirementIds: [] },
    name,
    rank,
    taxId: TAX_ID_FIXTURE,
    treatment: TaxScheduleFixtures.buildPercentage('0.21'),
    validity: { from: null, to: null },
    ...properties,
  };
}

function buildMatch(properties: Partial<TaxRuleMatch>): TaxRuleMatch {
  return {
    conditions: [],
    taxClassIds: [],
    taxRequirementIds: [],
    ...properties,
  };
}

async function createRecords(prismaClient: PrismaClient): Promise<void> {
  await prismaClient.storeEntityRef.create({ data: { id: STORE_ID_FIXTURE } });
  await new TaxClassPersistencePrismaAdapter(prismaClient).createMany(
    new CreateManyTaxClassCommand({
      storeId: STORE_ID_FIXTURE,
      taxClasses: Object.entries(TAX_CLASS_ID_FIXTURES).map(
        ([name, id]: [string, string]): CreateTaxClassCommand => ({ id, name }),
      ),
    }),
  );
  await new TaxZonePersistencePrismaAdapter(prismaClient).createMany(
    new CreateManyTaxZoneCommand({
      storeId: STORE_ID_FIXTURE,
      taxZones: [
        { ...TaxZoneCommandFixtures.anyToCreate, id: TAX_ZONE_ID_FIXTURE },
      ],
    }),
  );
  await new TaxRequirementPersistencePrismaAdapter(prismaClient).createMany(
    new CreateManyTaxRequirementCommand({
      storeId: STORE_ID_FIXTURE,
      taxRequirements: [
        {
          ...TaxRequirementCommandFixtures.anyToCreate,
          id: RECOGNITION_ID_FIXTURE,
        },
      ],
    }),
  );
  await new TaxPersistencePrismaAdapter(prismaClient).createMany(
    new CreateManyTaxCommand({
      storeId: STORE_ID_FIXTURE,
      taxes: [
        {
          ...TaxCommandFixtures.anyToCreate,
          id: TAX_ID_FIXTURE,
          taxZoneId: TAX_ZONE_ID_FIXTURE,
        },
      ],
    }),
  );
  await new TaxRulePersistencePrismaAdapter(prismaClient).createMany(
    new CreateManyTaxRuleCommand({
      storeId: STORE_ID_FIXTURE,
      taxRules: [
        buildTaxRuleToCreate('General', 40, {}),
        buildTaxRuleToCreate('Holiday', 5, {
          treatment: TaxScheduleFixtures.buildUntaxed(
            UntaxedCategory.exempt,
            'HOLIDAY',
          ),
          validity: { from: '2026-08-07', to: '2026-08-10' },
        }),
        buildTaxRuleToCreate('Adapted vehicles', 10, {
          match: buildMatch({
            taxClassIds: [TAX_CLASS_ID_FIXTURES.vehicles],
            taxRequirementIds: [RECOGNITION_ID_FIXTURE],
          }),
          treatment: TaxScheduleFixtures.buildPercentage('0.04'),
        }),
        buildTaxRuleToCreate('Books', 20, {
          match: buildMatch({ taxClassIds: [TAX_CLASS_ID_FIXTURES.books] }),
          treatment: TaxScheduleFixtures.buildPercentage('0.04'),
        }),
        buildTaxRuleToCreate('Shipping', 30, {
          match: buildMatch({ taxClassIds: [TAX_CLASS_ID_FIXTURES.shipping] }),
          treatment: { type: TaxTreatmentType.followItems },
        }),
      ],
    }),
  );
}

function buildCheckout(
  requirementAnswers: readonly TaxRequirementAnswer[],
): TaxableOrder {
  return TaxableOrderFixtures.buildOrder(
    [
      TaxableOrderFixtures.buildItem('car', '20000', {
        taxClassId: TAX_CLASS_ID_FIXTURES.vehicles,
      }),
      TaxableOrderFixtures.buildItem('book', '20.80', {
        amountIncludesTax: true,
        taxClassId: TAX_CLASS_ID_FIXTURES.books,
      }),
      TaxableOrderFixtures.buildItem('e-book', '10.40', {
        amountIncludesTax: true,
        supply: { type: TaxSupplyKind.remote },
        taxClassId: TAX_CLASS_ID_FIXTURES.books,
      }),
      TaxableOrderFixtures.buildItem('workshop', '100', {
        supply: {
          address: TaxableOrderFixtures.madrid,
          type: TaxSupplyKind.onSite,
        },
      }),
    ],
    {
      deliveries: [
        {
          charges: [
            TaxableOrderFixtures.buildCharge('courier', '50', {
              taxClassId: TAX_CLASS_ID_FIXTURES.shipping,
            }),
          ],
          destination: TaxableOrderFixtures.madrid,
          id: 'delivery',
          origin: TaxableOrderFixtures.madrid,
        },
      ],
      requirementAnswers,
    },
  );
}

describe(TaxSchedulePersistencePrismaAdapter, () => {
  let calculateTaxesQueryHandler: CalculateTaxesQueryHandler;
  let prismaClient: PrismaClient;
  let taxSchedulePersistencePrismaAdapter: TaxSchedulePersistencePrismaAdapter;

  beforeAll(async () => {
    prismaClient = buildPrismaClientFixture();
    taxSchedulePersistencePrismaAdapter =
      new TaxSchedulePersistencePrismaAdapter(prismaClient);
    calculateTaxesQueryHandler = new CalculateTaxesQueryHandler(
      taxSchedulePersistencePrismaAdapter,
    );
    await createRecords(prismaClient);
  });

  afterAll(async () => {
    await prismaClient.storeEntityRef.delete({
      where: { id: STORE_ID_FIXTURE },
    });
    await prismaClient.$disconnect();
  });

  describe('.findOne', () => {
    describe.each<[string, string, string[]]>([
      [
        'a date before a dated tax rule',
        '2026-08-06',
        ['Adapted vehicles', 'Books', 'Shipping', 'General'],
      ],
      [
        'the first date of a tax rule',
        '2026-08-07',
        ['Holiday', 'Adapted vehicles', 'Books', 'Shipping', 'General'],
      ],
      [
        'the date a tax rule ends',
        '2026-08-10',
        ['Adapted vehicles', 'Books', 'Shipping', 'General'],
      ],
    ])('having %s', (_: string, validOnFixture: string, expected: string[]) => {
      describe('when called', () => {
        let result: TaxSchedule | null;

        beforeAll(async () => {
          result = await taxSchedulePersistencePrismaAdapter.findOne({
            filters: { storeIds: [STORE_ID_FIXTURE] },
            validOn: validOnFixture,
          });
        });

        it('should return the tax rules of the date, by rank', () => {
          expect(
            result?.taxRules.map(({ name }: TaxRule): string => name),
          ).toStrictEqual(expected);
        });

        it('should return the other records of the store', () => {
          expect({
            taxClassIds: new Set(result?.taxClassIds),
            taxes: result?.taxes.map(({ id }: Tax): string => id),
            taxRequirements: result?.taxRequirements.map(
              ({ steps }: TaxRequirement): number => steps.length,
            ),
            taxZones: result?.taxZones.map(
              ({ areas }: TaxZone): number => areas.length,
            ),
          }).toStrictEqual({
            taxClassIds: new Set(Object.values(TAX_CLASS_ID_FIXTURES)),
            taxes: [TAX_ID_FIXTURE],
            taxRequirements: [2],
            taxZones: [2],
          });
        });
      });
    });

    describe('having an unknown store', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await taxSchedulePersistencePrismaAdapter.findOne({
            filters: { storeIds: [randomUUID()] },
            validOn: '2026-12-26',
          });
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });
  });

  describe('having the checkout of the design', () => {
    describe.each<[string, TaxRequirementAnswer[], string[] | null]>([
      ['without an answer', [], null],
      [
        'with a requirement that is met',
        [
          {
            isMet: true,
            lineIds: ['car'],
            taxRequirementId: RECOGNITION_ID_FIXTURE,
          },
        ],
        ['20180.00', '21004.20', '21004.20'],
      ],
      [
        'with a requirement that is not met',
        [
          {
            isMet: false,
            lineIds: ['car'],
            taxRequirementId: RECOGNITION_ID_FIXTURE,
          },
        ],
        ['20180.00', '24412.69', '24412.69'],
      ],
    ])(
      'when calculated %s',
      (
        _: string,
        answersFixture: TaxRequirementAnswer[],
        expected: string[] | null,
      ) => {
        let result: TaxCalculation;

        beforeAll(async () => {
          result = await calculateTaxesQueryHandler.handle(
            new CalculateTaxesQuery({
              order: buildCheckout(answersFixture),
              storeId: STORE_ID_FIXTURE,
            }),
          );
        });

        it('should return the totals of the design', () => {
          expect(describeTaxTotals(result)).toStrictEqual(expected);
        });
      },
    );
  });
});

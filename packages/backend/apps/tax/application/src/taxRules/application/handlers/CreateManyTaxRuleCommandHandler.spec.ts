import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { TaxClassNotFoundError } from '../../../taxClasses/application/models/TaxClassNotFoundError.js';
import { TaxConditionFixtures } from '../../../taxConditions/domain/fixtures/TaxConditionFixtures.js';
import { TaxFixtures } from '../../../taxes/application/fixtures/TaxFixtures.js';
import { TaxFindQuery } from '../../../taxes/application/models/TaxFindQuery.js';
import { TaxNotFoundError } from '../../../taxes/application/models/TaxNotFoundError.js';
import { type TaxPersistenceOutputPort } from '../../../taxes/application/ports/TaxPersistenceOutputPort.js';
import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { TaxRuleCommandFixtures } from '../fixtures/TaxRuleCommandFixtures.js';
import { TaxRuleFixtures } from '../fixtures/TaxRuleFixtures.js';
import { CreateManyTaxRuleCommand } from '../models/CreateManyTaxRuleCommand.js';
import { TaxRuleInvalidError } from '../models/TaxRuleInvalidError.js';
import { type TaxRuleToCreate } from '../models/TaxRuleToCreate.js';
import { type TaxRulePersistenceOutputPort } from '../ports/TaxRulePersistenceOutputPort.js';
import { CreateManyTaxRuleCommandHandler } from './CreateManyTaxRuleCommandHandler.js';

function buildCommandFixture(
  properties: Partial<TaxRuleToCreate>,
  storeId: string = TaxRuleFixtures.any.storeId,
): CreateManyTaxRuleCommand {
  return new CreateManyTaxRuleCommand({
    storeId,
    taxRules: [
      {
        ...TaxRuleCommandFixtures.anyToCreate,
        id: TaxRuleFixtures.any.id,
        ...properties,
      },
    ],
  });
}

describe(CreateManyTaxRuleCommandHandler, () => {
  let taxPersistenceOutputPortMock: Mocked<TaxPersistenceOutputPort>;
  let taxRulePersistenceOutputPortMock: Mocked<TaxRulePersistenceOutputPort>;
  let createManyTaxRuleCommandHandler: CreateManyTaxRuleCommandHandler;

  beforeAll(() => {
    taxPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    taxRulePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    createManyTaxRuleCommandHandler = new CreateManyTaxRuleCommandHandler(
      taxPersistenceOutputPortMock,
      taxRulePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having a tax rule with uppercase ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          taxPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            TaxFixtures.any,
          ]);

          await createManyTaxRuleCommandHandler.handle(
            buildCommandFixture(
              { taxId: TaxFixtures.any.id.toUpperCase() },
              TaxRuleFixtures.any.storeId.toUpperCase(),
            ),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the tax in the store', () => {
          expect(
            taxPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new TaxFindQuery({
              filters: {
                ids: [TaxFixtures.any.id],
                storeIds: [TaxRuleFixtures.any.storeId.toUpperCase()],
              },
            }),
          );
        });

        it('should create the tax rule with lowercase ids', () => {
          expect(
            taxRulePersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(buildCommandFixture({}));
        });
      });
    });

    describe('having no tax rules', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await createManyTaxRuleCommandHandler.handle(
            new CreateManyTaxRuleCommand({
              storeId: TaxRuleFixtures.any.storeId,
              taxRules: [],
            }),
          );
        });

        it('should not create anything', () => {
          expect(
            taxRulePersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe.each<
      [string, CreateManyTaxRuleCommand, Tax[], (error: unknown) => boolean]
    >([
      [
        'a malformed store id',
        buildCommandFixture({}, 'not-a-uuid'),
        [TaxFixtures.any],
        TaxNotFoundError.is,
      ],
      [
        'a malformed tax id',
        buildCommandFixture({ taxId: 'not-a-uuid' }),
        [TaxFixtures.any],
        TaxNotFoundError.is,
      ],
      [
        'a tax that the store does not have',
        buildCommandFixture({}),
        [],
        TaxNotFoundError.is,
      ],
      [
        'a malformed tax class id',
        buildCommandFixture({
          match: { ...TaxRuleFixtures.any.match, taxClassIds: ['not-a-uuid'] },
        }),
        [TaxFixtures.any],
        TaxClassNotFoundError.is,
      ],
      [
        'a blank name',
        buildCommandFixture({ name: ' ' }),
        [TaxFixtures.any],
        TaxRuleInvalidError.is,
      ],
      [
        'a negative rank',
        buildCommandFixture({ rank: -1 }),
        [TaxFixtures.any],
        TaxRuleInvalidError.is,
      ],
      [
        'a malformed validity',
        buildCommandFixture({ validity: { from: '2026-02-30', to: null } }),
        [TaxFixtures.any],
        TaxRuleInvalidError.is,
      ],
      [
        'a malformed condition',
        buildCommandFixture({
          match: {
            ...TaxRuleFixtures.any.match,
            conditions: [
              { ...TaxConditionFixtures.withTypeSupplyKind, supplyKinds: [] },
            ],
          },
        }),
        [TaxFixtures.any],
        TaxRuleInvalidError.is,
      ],
      [
        'a percentage in an order tax',
        buildCommandFixture({}),
        [TaxFixtures.withScopeOrder],
        TaxRuleInvalidError.is,
      ],
    ])(
      'having %s',
      (
        _: string,
        commandFixture: CreateManyTaxRuleCommand,
        taxesFixture: Tax[],
        isExpectedError: (error: unknown) => boolean,
      ) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            taxPersistenceOutputPortMock.findMany.mockResolvedValue(
              taxesFixture,
            );

            try {
              await createManyTaxRuleCommandHandler.handle(commandFixture);
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.resetAllMocks();
          });

          it('should not create anything', () => {
            expect(
              taxRulePersistenceOutputPortMock.createMany,
            ).not.toHaveBeenCalled();
          });

          it('should throw the expected error', () => {
            expect(isExpectedError(thrown)).toBe(true);
          });
        });
      },
    );
  });
});

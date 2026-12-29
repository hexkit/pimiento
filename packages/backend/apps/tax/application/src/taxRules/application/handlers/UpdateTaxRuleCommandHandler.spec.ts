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
import { type TaxPersistenceOutputPort } from '../../../taxes/application/ports/TaxPersistenceOutputPort.js';
import { TaxTreatmentFixtures } from '../../domain/fixtures/TaxTreatmentFixtures.js';
import { type TaxRule } from '../../domain/models/TaxRule.js';
import { TaxRuleCommandFixtures } from '../fixtures/TaxRuleCommandFixtures.js';
import { TaxRuleFixtures } from '../fixtures/TaxRuleFixtures.js';
import { TaxRuleFindQuery } from '../models/TaxRuleFindQuery.js';
import { TaxRuleInvalidError } from '../models/TaxRuleInvalidError.js';
import { TaxRuleNotFoundError } from '../models/TaxRuleNotFoundError.js';
import { type UpdateTaxRuleCommand } from '../models/UpdateTaxRuleCommand.js';
import { type TaxRulePersistenceOutputPort } from '../ports/TaxRulePersistenceOutputPort.js';
import { UpdateTaxRuleCommandHandler } from './UpdateTaxRuleCommandHandler.js';

describe(UpdateTaxRuleCommandHandler, () => {
  let taxPersistenceOutputPortMock: Mocked<TaxPersistenceOutputPort>;
  let taxRulePersistenceOutputPortMock: Mocked<TaxRulePersistenceOutputPort>;
  let updateTaxRuleCommandHandler: UpdateTaxRuleCommandHandler;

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

    updateTaxRuleCommandHandler = new UpdateTaxRuleCommandHandler(
      taxPersistenceOutputPortMock,
      taxRulePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, UpdateTaxRuleCommand]>([
      ['every property but the treatment', TaxRuleCommandFixtures.anyUpdate],
      ['no property', TaxRuleCommandFixtures.withoutChanges],
      [
        'the tax of the tax rule',
        TaxRuleCommandFixtures.buildUpdate({
          taxId: TaxRuleFixtures.any.taxId,
        }),
      ],
    ])('having %s', (_: string, commandFixture: UpdateTaxRuleCommand) => {
      describe('when called', () => {
        beforeAll(async () => {
          await updateTaxRuleCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not find the tax', () => {
          expect(taxPersistenceOutputPortMock.findOne).not.toHaveBeenCalled();
        });

        it('should update the tax rule', () => {
          expect(
            taxRulePersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });
      });
    });

    describe.each<[string, string | undefined, string[] | undefined]>([
      ['a treatment', undefined, undefined],
      [
        'a treatment and the tax of the tax rule',
        TaxRuleFixtures.any.taxId,
        [TaxRuleFixtures.any.taxId],
      ],
    ])(
      'having %s',
      (
        _: string,
        taxIdFixture: string | undefined,
        expectedTaxIds: string[] | undefined,
      ) => {
        describe('when called, and the scope of the tax allows it', () => {
          let commandFixture: UpdateTaxRuleCommand;

          beforeAll(async () => {
            commandFixture = TaxRuleCommandFixtures.buildUpdate({
              taxId: taxIdFixture,
              treatment: TaxTreatmentFixtures.withTypeTaxed,
            });

            taxRulePersistenceOutputPortMock.findOne.mockResolvedValueOnce(
              TaxRuleFixtures.any,
            );
            taxPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
              TaxFixtures.any,
            );

            await updateTaxRuleCommandHandler.handle(commandFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should find the tax rule in the store and the tax', () => {
            expect(
              taxRulePersistenceOutputPortMock.findOne,
            ).toHaveBeenCalledExactlyOnceWith(
              new TaxRuleFindQuery({
                filters: {
                  ids: [commandFixture.id],
                  storeIds: [commandFixture.storeId],
                  taxIds: expectedTaxIds,
                },
              }),
            );
          });

          it('should find the tax of the tax rule', () => {
            expect(
              taxPersistenceOutputPortMock.findOne,
            ).toHaveBeenCalledExactlyOnceWith(
              new TaxFindQuery({
                filters: { ids: [TaxRuleFixtures.any.taxId] },
              }),
            );
          });

          it('should update the tax rule', () => {
            expect(
              taxRulePersistenceOutputPortMock.update,
            ).toHaveBeenCalledExactlyOnceWith(commandFixture);
          });
        });
      },
    );

    describe.each<
      [
        string,
        Partial<UpdateTaxRuleCommand>,
        TaxRule | null,
        (error: unknown) => boolean,
      ]
    >([
      [
        'a malformed id',
        { id: 'not-a-uuid' },
        TaxRuleFixtures.any,
        TaxRuleNotFoundError.is,
      ],
      [
        'a malformed store id',
        { storeId: 'not-a-uuid' },
        TaxRuleFixtures.any,
        TaxRuleNotFoundError.is,
      ],
      [
        'a malformed tax id',
        { taxId: 'not-a-uuid' },
        TaxRuleFixtures.any,
        TaxRuleNotFoundError.is,
      ],
      [
        'a blank name',
        { name: ' ' },
        TaxRuleFixtures.any,
        TaxRuleInvalidError.is,
      ],
      [
        'a negative rank',
        { rank: -1 },
        TaxRuleFixtures.any,
        TaxRuleInvalidError.is,
      ],
      [
        'a malformed validity',
        { validity: { from: '2026-02-30', to: null } },
        TaxRuleFixtures.any,
        TaxRuleInvalidError.is,
      ],
      [
        'a malformed condition',
        {
          match: {
            ...TaxRuleFixtures.any.match,
            conditions: [
              { ...TaxConditionFixtures.withTypeSupplyKind, supplyKinds: [] },
            ],
          },
        },
        TaxRuleFixtures.any,
        TaxRuleInvalidError.is,
      ],
      [
        'a malformed tax class id',
        {
          match: { ...TaxRuleFixtures.any.match, taxClassIds: ['not-a-uuid'] },
        },
        TaxRuleFixtures.any,
        TaxClassNotFoundError.is,
      ],
      [
        'an order fee in a line tax',
        { treatment: TaxTreatmentFixtures.withTypeTaxedAndOrderFee },
        TaxRuleFixtures.any,
        TaxRuleInvalidError.is,
      ],
      [
        'a treatment of an unknown tax rule',
        { treatment: TaxTreatmentFixtures.withTypeTaxed },
        null,
        TaxRuleNotFoundError.is,
      ],
    ])(
      'having %s',
      (
        _: string,
        propertiesFixture: Partial<UpdateTaxRuleCommand>,
        taxRuleFixture: TaxRule | null,
        isExpectedError: (error: unknown) => boolean,
      ) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            taxRulePersistenceOutputPortMock.findOne.mockResolvedValue(
              taxRuleFixture,
            );
            taxPersistenceOutputPortMock.findOne.mockResolvedValue(
              TaxFixtures.any,
            );

            try {
              await updateTaxRuleCommandHandler.handle(
                TaxRuleCommandFixtures.buildUpdate(propertiesFixture),
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.resetAllMocks();
          });

          it('should not update anything', () => {
            expect(
              taxRulePersistenceOutputPortMock.update,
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

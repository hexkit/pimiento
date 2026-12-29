import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { TaxRuleFixtures } from '../fixtures/TaxRuleFixtures.js';
import { DeleteManyTaxRuleCommand } from '../models/DeleteManyTaxRuleCommand.js';
import { TaxRuleFindQuery } from '../models/TaxRuleFindQuery.js';
import { TaxRuleNotFoundError } from '../models/TaxRuleNotFoundError.js';
import { type TaxRulePersistenceOutputPort } from '../ports/TaxRulePersistenceOutputPort.js';
import { DeleteManyTaxRuleCommandHandler } from './DeleteManyTaxRuleCommandHandler.js';

function buildCommandFixture(
  ids: readonly string[],
  storeId: string = TaxRuleFixtures.any.storeId,
  taxId?: string,
): DeleteManyTaxRuleCommand {
  return new DeleteManyTaxRuleCommand({ ids, storeId, taxId });
}

describe(DeleteManyTaxRuleCommandHandler, () => {
  let taxRulePersistenceOutputPortMock: Mocked<TaxRulePersistenceOutputPort>;
  let deleteManyTaxRuleCommandHandler: DeleteManyTaxRuleCommandHandler;

  beforeAll(() => {
    taxRulePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    deleteManyTaxRuleCommandHandler = new DeleteManyTaxRuleCommandHandler(
      taxRulePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe.each<[string, string | undefined, string[] | undefined]>([
      ['tax rules of the store', undefined, undefined],
      [
        'tax rules of the store and their tax',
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
        describe('when called', () => {
          let commandFixture: DeleteManyTaxRuleCommand;

          beforeAll(async () => {
            commandFixture = buildCommandFixture(
              [TaxRuleFixtures.any.id, TaxRuleFixtures.any.id.toUpperCase()],
              TaxRuleFixtures.any.storeId,
              taxIdFixture,
            );

            taxRulePersistenceOutputPortMock.findMany.mockResolvedValueOnce([
              TaxRuleFixtures.any,
            ]);

            await deleteManyTaxRuleCommandHandler.handle(commandFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should find the tax rules in the store and the tax', () => {
            expect(
              taxRulePersistenceOutputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              new TaxRuleFindQuery({
                filters: {
                  ids: commandFixture.ids,
                  storeIds: [commandFixture.storeId],
                  taxIds: expectedTaxIds,
                },
              }),
            );
          });

          it('should call taxRulePersistenceOutputPort.deleteMany()', () => {
            expect(
              taxRulePersistenceOutputPortMock.deleteMany,
            ).toHaveBeenCalledExactlyOnceWith(commandFixture);
          });
        });
      },
    );

    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await deleteManyTaxRuleCommandHandler.handle(buildCommandFixture([]));
        });

        it('should not call taxRulePersistenceOutputPort.deleteMany()', () => {
          expect(
            taxRulePersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe.each<[string, DeleteManyTaxRuleCommand]>([
      ['a malformed id', buildCommandFixture(['not-a-uuid'])],
      [
        'a malformed store id',
        buildCommandFixture([TaxRuleFixtures.any.id], 'not-a-uuid'),
      ],
      [
        'a malformed tax id',
        buildCommandFixture(
          [TaxRuleFixtures.any.id],
          TaxRuleFixtures.any.storeId,
          'not-a-uuid',
        ),
      ],
      [
        'an id that is not of the store',
        buildCommandFixture([
          TaxRuleFixtures.any.id,
          'ffffffff-0000-4000-8000-000000000000',
        ]),
      ],
    ])('having %s', (_: string, commandFixture: DeleteManyTaxRuleCommand) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          taxRulePersistenceOutputPortMock.findMany.mockResolvedValue([
            TaxRuleFixtures.any,
          ]);

          try {
            await deleteManyTaxRuleCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should not call taxRulePersistenceOutputPort.deleteMany()', () => {
          expect(
            taxRulePersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should throw a TaxRuleNotFoundError', () => {
          expect(TaxRuleNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });
});

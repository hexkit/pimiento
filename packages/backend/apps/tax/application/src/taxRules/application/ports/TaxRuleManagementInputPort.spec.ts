import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';

import { type UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { type TaxRule } from '../../domain/models/TaxRule.js';
import { TaxRuleCommandFixtures } from '../fixtures/TaxRuleCommandFixtures.js';
import { TaxRuleFixtures } from '../fixtures/TaxRuleFixtures.js';
import { CreateManyTaxRuleCommand } from '../models/CreateManyTaxRuleCommand.js';
import { DeleteManyTaxRuleCommand } from '../models/DeleteManyTaxRuleCommand.js';
import { TaxRuleFindQuery } from '../models/TaxRuleFindQuery.js';
import { TaxRuleNotFoundError } from '../models/TaxRuleNotFoundError.js';
import { TaxRuleManagementInputPort } from './TaxRuleManagementInputPort.js';

describe(TaxRuleManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let taxRuleManagementInputPort: TaxRuleManagementInputPort;

  beforeAll(() => {
    commandBusMock = { send: vitest.fn() } as Partial<
      Mocked<CommandBus>
    > as Mocked<CommandBus>;
    queryBusMock = { send: vitest.fn() } as Partial<
      Mocked<QueryBus>
    > as Mocked<QueryBus>;
    uuidV4GeneratorMock = { generate: vitest.fn() } as Partial<
      Mocked<UuidV4Generator>
    > as Mocked<UuidV4Generator>;

    taxRuleManagementInputPort = new TaxRuleManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having two tax rules', () => {
      describe('when called, and they are found in another order', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(TaxRuleFixtures.any.id)
            .mockReturnValueOnce(TaxRuleFixtures.another.id);
          queryBusMock.send.mockResolvedValueOnce([
            TaxRuleFixtures.another,
            TaxRuleFixtures.any,
          ]);

          result = await taxRuleManagementInputPort.createMany(
            TaxRuleFixtures.any.storeId,
            [
              TaxRuleCommandFixtures.anyToCreate,
              TaxRuleCommandFixtures.anotherToCreate,
            ],
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyTaxRuleCommand with new ids', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyTaxRuleCommand({
              storeId: TaxRuleFixtures.any.storeId,
              taxRules: [
                {
                  ...TaxRuleCommandFixtures.anyToCreate,
                  id: TaxRuleFixtures.any.id,
                },
                {
                  ...TaxRuleCommandFixtures.anotherToCreate,
                  id: TaxRuleFixtures.another.id,
                },
              ],
            }),
          );
        });

        it('should return the tax rules in the order they were sent', () => {
          expect(result).toStrictEqual([
            TaxRuleFixtures.any,
            TaxRuleFixtures.another,
          ]);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('when called', () => {
      let commandFixture: DeleteManyTaxRuleCommand;

      beforeAll(async () => {
        commandFixture = new DeleteManyTaxRuleCommand({
          ids: [TaxRuleFixtures.any.id],
          storeId: TaxRuleFixtures.any.storeId,
          taxId: TaxRuleFixtures.any.taxId,
        });

        await taxRuleManagementInputPort.deleteMany(commandFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send a DeleteManyTaxRuleCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          commandFixture,
        );
      });
    });
  });

  describe('.findOne', () => {
    describe.each<[string, TaxRule[], TaxRule | null]>([
      ['a tax rule is found', [TaxRuleFixtures.any], TaxRuleFixtures.any],
      ['no tax rule is found', [], null],
    ])(
      'when called, and %s',
      (_: string, foundFixture: TaxRule[], expected: TaxRule | null) => {
        let queryFixture: TaxRuleFindQuery;
        let result: unknown;

        beforeAll(async () => {
          queryFixture = new TaxRuleFindQuery({
            filters: { ids: [TaxRuleFixtures.any.id] },
          });
          queryBusMock.send.mockResolvedValueOnce(foundFixture);

          result = await taxRuleManagementInputPort.findOne(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a TaxRuleFindQuery', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            queryFixture,
          );
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      },
    );
  });

  describe('.update', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        queryBusMock.send.mockResolvedValueOnce([TaxRuleFixtures.any]);

        result = await taxRuleManagementInputPort.update(
          TaxRuleCommandFixtures.anyUpdate,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send an UpdateTaxRuleCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          TaxRuleCommandFixtures.anyUpdate,
        );
      });

      it('should return the tax rule', () => {
        expect(result).toStrictEqual(TaxRuleFixtures.any);
      });
    });

    describe('when called, and the tax rule was deleted meanwhile', () => {
      let thrown: unknown;

      beforeAll(async () => {
        queryBusMock.send.mockResolvedValueOnce([]);

        try {
          await taxRuleManagementInputPort.update(
            TaxRuleCommandFixtures.anyUpdate,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw a TaxRuleNotFoundError', () => {
        expect(TaxRuleNotFoundError.is(thrown)).toBe(true);
      });
    });
  });
});

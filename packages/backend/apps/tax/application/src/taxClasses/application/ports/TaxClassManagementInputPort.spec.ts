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
import { type TaxClass } from '../../domain/models/TaxClass.js';
import { TaxClassCommandFixtures } from '../fixtures/TaxClassCommandFixtures.js';
import { TaxClassFixtures } from '../fixtures/TaxClassFixtures.js';
import { CreateManyTaxClassCommand } from '../models/CreateManyTaxClassCommand.js';
import { DeleteManyTaxClassCommand } from '../models/DeleteManyTaxClassCommand.js';
import { TaxClassFindQuery } from '../models/TaxClassFindQuery.js';
import { TaxClassNotFoundError } from '../models/TaxClassNotFoundError.js';
import { TaxClassManagementInputPort } from './TaxClassManagementInputPort.js';

describe(TaxClassManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let taxClassManagementInputPort: TaxClassManagementInputPort;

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

    taxClassManagementInputPort = new TaxClassManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having two tax classes', () => {
      describe('when called, and they are found in another order', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(TaxClassFixtures.any.id)
            .mockReturnValueOnce(TaxClassFixtures.another.id);
          queryBusMock.send.mockResolvedValueOnce([
            TaxClassFixtures.another,
            TaxClassFixtures.any,
          ]);

          result = await taxClassManagementInputPort.createMany(
            TaxClassFixtures.any.storeId,
            [
              TaxClassCommandFixtures.anyToCreate,
              TaxClassCommandFixtures.anotherToCreate,
            ],
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyTaxClassCommand with new ids', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyTaxClassCommand({
              storeId: TaxClassFixtures.any.storeId,
              taxClasses: [
                {
                  ...TaxClassCommandFixtures.anyToCreate,
                  id: TaxClassFixtures.any.id,
                },
                {
                  ...TaxClassCommandFixtures.anotherToCreate,
                  id: TaxClassFixtures.another.id,
                },
              ],
            }),
          );
        });

        it('should return the tax classes in the order they were sent', () => {
          expect(result).toStrictEqual([
            TaxClassFixtures.any,
            TaxClassFixtures.another,
          ]);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('when called', () => {
      let commandFixture: DeleteManyTaxClassCommand;

      beforeAll(async () => {
        commandFixture = new DeleteManyTaxClassCommand({
          ids: [TaxClassFixtures.any.id],
          storeId: TaxClassFixtures.any.storeId,
        });

        await taxClassManagementInputPort.deleteMany(commandFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send a DeleteManyTaxClassCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          commandFixture,
        );
      });
    });
  });

  describe('.findOne', () => {
    describe.each<[string, TaxClass[], TaxClass | null]>([
      ['a tax class is found', [TaxClassFixtures.any], TaxClassFixtures.any],
      ['no tax class is found', [], null],
    ])(
      'when called, and %s',
      (_: string, foundFixture: TaxClass[], expected: TaxClass | null) => {
        let queryFixture: TaxClassFindQuery;
        let result: unknown;

        beforeAll(async () => {
          queryFixture = new TaxClassFindQuery({
            filters: { ids: [TaxClassFixtures.any.id] },
          });
          queryBusMock.send.mockResolvedValueOnce(foundFixture);

          result = await taxClassManagementInputPort.findOne(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a TaxClassFindQuery', () => {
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
        queryBusMock.send.mockResolvedValueOnce([TaxClassFixtures.any]);

        result = await taxClassManagementInputPort.update(
          TaxClassCommandFixtures.anyUpdate,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send an UpdateTaxClassCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          TaxClassCommandFixtures.anyUpdate,
        );
      });

      it('should return the tax class', () => {
        expect(result).toStrictEqual(TaxClassFixtures.any);
      });
    });

    describe('when called, and the tax class was deleted meanwhile', () => {
      let thrown: unknown;

      beforeAll(async () => {
        queryBusMock.send.mockResolvedValueOnce([]);

        try {
          await taxClassManagementInputPort.update(
            TaxClassCommandFixtures.anyUpdate,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw a TaxClassNotFoundError', () => {
        expect(TaxClassNotFoundError.is(thrown)).toBe(true);
      });
    });
  });
});

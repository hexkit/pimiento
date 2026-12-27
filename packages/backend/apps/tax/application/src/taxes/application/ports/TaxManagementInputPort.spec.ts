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
import { type Tax } from '../../domain/models/Tax.js';
import { TaxCommandFixtures } from '../fixtures/TaxCommandFixtures.js';
import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { CreateManyTaxCommand } from '../models/CreateManyTaxCommand.js';
import { DeleteManyTaxCommand } from '../models/DeleteManyTaxCommand.js';
import { TaxFindQuery } from '../models/TaxFindQuery.js';
import { TaxNotFoundError } from '../models/TaxNotFoundError.js';
import { TaxManagementInputPort } from './TaxManagementInputPort.js';

describe(TaxManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let taxManagementInputPort: TaxManagementInputPort;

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

    taxManagementInputPort = new TaxManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having two taxes', () => {
      describe('when called, and they are found in another order', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(TaxFixtures.any.id)
            .mockReturnValueOnce(TaxFixtures.another.id);
          queryBusMock.send.mockResolvedValueOnce([
            TaxFixtures.another,
            TaxFixtures.any,
          ]);

          result = await taxManagementInputPort.createMany(
            TaxFixtures.any.storeId,
            [
              TaxCommandFixtures.anyToCreate,
              TaxCommandFixtures.anotherToCreate,
            ],
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyTaxCommand with new ids', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyTaxCommand({
              storeId: TaxFixtures.any.storeId,
              taxes: [
                { ...TaxCommandFixtures.anyToCreate, id: TaxFixtures.any.id },
                {
                  ...TaxCommandFixtures.anotherToCreate,
                  id: TaxFixtures.another.id,
                },
              ],
            }),
          );
        });

        it('should return the taxes in the order they were sent', () => {
          expect(result).toStrictEqual([TaxFixtures.any, TaxFixtures.another]);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('when called', () => {
      let commandFixture: DeleteManyTaxCommand;

      beforeAll(async () => {
        commandFixture = new DeleteManyTaxCommand({
          ids: [TaxFixtures.any.id],
          storeId: TaxFixtures.any.storeId,
        });

        await taxManagementInputPort.deleteMany(commandFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send a DeleteManyTaxCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          commandFixture,
        );
      });
    });
  });

  describe('.findOne', () => {
    describe.each<[string, Tax[], Tax | null]>([
      ['a tax is found', [TaxFixtures.any], TaxFixtures.any],
      ['no tax is found', [], null],
    ])(
      'when called, and %s',
      (_: string, foundFixture: Tax[], expected: Tax | null) => {
        let queryFixture: TaxFindQuery;
        let result: unknown;

        beforeAll(async () => {
          queryFixture = new TaxFindQuery({
            filters: { ids: [TaxFixtures.any.id] },
          });
          queryBusMock.send.mockResolvedValueOnce(foundFixture);

          result = await taxManagementInputPort.findOne(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a TaxFindQuery', () => {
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
        queryBusMock.send.mockResolvedValueOnce([TaxFixtures.any]);

        result = await taxManagementInputPort.update(
          TaxCommandFixtures.anyUpdate,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send an UpdateTaxCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          TaxCommandFixtures.anyUpdate,
        );
      });

      it('should return the tax', () => {
        expect(result).toStrictEqual(TaxFixtures.any);
      });
    });

    describe('when called, and the tax was deleted meanwhile', () => {
      let thrown: unknown;

      beforeAll(async () => {
        queryBusMock.send.mockResolvedValueOnce([]);

        try {
          await taxManagementInputPort.update(TaxCommandFixtures.anyUpdate);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw a TaxNotFoundError', () => {
        expect(TaxNotFoundError.is(thrown)).toBe(true);
      });
    });
  });
});

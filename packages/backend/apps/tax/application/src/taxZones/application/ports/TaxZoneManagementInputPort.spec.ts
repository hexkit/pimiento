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
import { type TaxZone } from '../../domain/models/TaxZone.js';
import { TaxZoneCommandFixtures } from '../fixtures/TaxZoneCommandFixtures.js';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.js';
import { CreateManyTaxZoneCommand } from '../models/CreateManyTaxZoneCommand.js';
import { DeleteManyTaxZoneCommand } from '../models/DeleteManyTaxZoneCommand.js';
import { TaxZoneFindQuery } from '../models/TaxZoneFindQuery.js';
import { TaxZoneNotFoundError } from '../models/TaxZoneNotFoundError.js';
import { TaxZoneManagementInputPort } from './TaxZoneManagementInputPort.js';

describe(TaxZoneManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let taxZoneManagementInputPort: TaxZoneManagementInputPort;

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

    taxZoneManagementInputPort = new TaxZoneManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having two tax zones', () => {
      describe('when called, and they are found in another order', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(TaxZoneFixtures.any.id)
            .mockReturnValueOnce(TaxZoneFixtures.another.id);
          queryBusMock.send.mockResolvedValueOnce([
            TaxZoneFixtures.another,
            TaxZoneFixtures.any,
          ]);

          result = await taxZoneManagementInputPort.createMany(
            TaxZoneFixtures.any.storeId,
            [
              TaxZoneCommandFixtures.anyToCreate,
              TaxZoneCommandFixtures.anotherToCreate,
            ],
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyTaxZoneCommand with new ids', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyTaxZoneCommand({
              storeId: TaxZoneFixtures.any.storeId,
              taxZones: [
                {
                  ...TaxZoneCommandFixtures.anyToCreate,
                  id: TaxZoneFixtures.any.id,
                },
                {
                  ...TaxZoneCommandFixtures.anotherToCreate,
                  id: TaxZoneFixtures.another.id,
                },
              ],
            }),
          );
        });

        it('should return the tax zones in the order they were sent', () => {
          expect(result).toStrictEqual([
            TaxZoneFixtures.any,
            TaxZoneFixtures.another,
          ]);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('when called', () => {
      let commandFixture: DeleteManyTaxZoneCommand;

      beforeAll(async () => {
        commandFixture = new DeleteManyTaxZoneCommand({
          ids: [TaxZoneFixtures.any.id],
          storeId: TaxZoneFixtures.any.storeId,
        });

        await taxZoneManagementInputPort.deleteMany(commandFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send a DeleteManyTaxZoneCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          commandFixture,
        );
      });
    });
  });

  describe('.findOne', () => {
    describe.each<[string, TaxZone[], TaxZone | null]>([
      ['a tax zone is found', [TaxZoneFixtures.any], TaxZoneFixtures.any],
      ['no tax zone is found', [], null],
    ])(
      'when called, and %s',
      (_: string, foundFixture: TaxZone[], expected: TaxZone | null) => {
        let queryFixture: TaxZoneFindQuery;
        let result: unknown;

        beforeAll(async () => {
          queryFixture = new TaxZoneFindQuery({
            filters: { ids: [TaxZoneFixtures.any.id] },
          });
          queryBusMock.send.mockResolvedValueOnce(foundFixture);

          result = await taxZoneManagementInputPort.findOne(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a TaxZoneFindQuery', () => {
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
        queryBusMock.send.mockResolvedValueOnce([TaxZoneFixtures.any]);

        result = await taxZoneManagementInputPort.update(
          TaxZoneCommandFixtures.anyUpdate,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send an UpdateTaxZoneCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          TaxZoneCommandFixtures.anyUpdate,
        );
      });

      it('should return the tax zone', () => {
        expect(result).toStrictEqual(TaxZoneFixtures.any);
      });
    });

    describe('when called, and the tax zone was deleted meanwhile', () => {
      let thrown: unknown;

      beforeAll(async () => {
        queryBusMock.send.mockResolvedValueOnce([]);

        try {
          await taxZoneManagementInputPort.update(
            TaxZoneCommandFixtures.anyUpdate,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw a TaxZoneNotFoundError', () => {
        expect(TaxZoneNotFoundError.is(thrown)).toBe(true);
      });
    });
  });
});

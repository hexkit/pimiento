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
import { type TaxRequirement } from '../../domain/models/TaxRequirement.js';
import { TaxRequirementCommandFixtures } from '../fixtures/TaxRequirementCommandFixtures.js';
import { TaxRequirementFixtures } from '../fixtures/TaxRequirementFixtures.js';
import { CreateManyTaxRequirementCommand } from '../models/CreateManyTaxRequirementCommand.js';
import { DeleteManyTaxRequirementCommand } from '../models/DeleteManyTaxRequirementCommand.js';
import { TaxRequirementFindQuery } from '../models/TaxRequirementFindQuery.js';
import { TaxRequirementNotFoundError } from '../models/TaxRequirementNotFoundError.js';
import { TaxRequirementManagementInputPort } from './TaxRequirementManagementInputPort.js';

describe(TaxRequirementManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let taxRequirementManagementInputPort: TaxRequirementManagementInputPort;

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

    taxRequirementManagementInputPort = new TaxRequirementManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.createMany', () => {
    describe('having two tax requirements', () => {
      describe('when called, and they are found in another order', () => {
        let result: unknown;

        beforeAll(async () => {
          uuidV4GeneratorMock.generate
            .mockReturnValueOnce(TaxRequirementFixtures.any.id)
            .mockReturnValueOnce(TaxRequirementFixtures.another.id);
          queryBusMock.send.mockResolvedValueOnce([
            TaxRequirementFixtures.another,
            TaxRequirementFixtures.any,
          ]);

          result = await taxRequirementManagementInputPort.createMany(
            TaxRequirementFixtures.any.storeId,
            [
              TaxRequirementCommandFixtures.anyToCreate,
              TaxRequirementCommandFixtures.anotherToCreate,
            ],
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a CreateManyTaxRequirementCommand with new ids', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateManyTaxRequirementCommand({
              storeId: TaxRequirementFixtures.any.storeId,
              taxRequirements: [
                {
                  ...TaxRequirementCommandFixtures.anyToCreate,
                  id: TaxRequirementFixtures.any.id,
                },
                {
                  ...TaxRequirementCommandFixtures.anotherToCreate,
                  id: TaxRequirementFixtures.another.id,
                },
              ],
            }),
          );
        });

        it('should return the tax requirements in the order they were sent', () => {
          expect(result).toStrictEqual([
            TaxRequirementFixtures.any,
            TaxRequirementFixtures.another,
          ]);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('when called', () => {
      let commandFixture: DeleteManyTaxRequirementCommand;

      beforeAll(async () => {
        commandFixture = new DeleteManyTaxRequirementCommand({
          ids: [TaxRequirementFixtures.any.id],
          storeId: TaxRequirementFixtures.any.storeId,
        });

        await taxRequirementManagementInputPort.deleteMany(commandFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send a DeleteManyTaxRequirementCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          commandFixture,
        );
      });
    });
  });

  describe('.findOne', () => {
    describe.each<[string, TaxRequirement[], TaxRequirement | null]>([
      [
        'a tax requirement is found',
        [TaxRequirementFixtures.any],
        TaxRequirementFixtures.any,
      ],
      ['no tax requirement is found', [], null],
    ])(
      'when called, and %s',
      (
        _: string,
        foundFixture: TaxRequirement[],
        expected: TaxRequirement | null,
      ) => {
        let queryFixture: TaxRequirementFindQuery;
        let result: unknown;

        beforeAll(async () => {
          queryFixture = new TaxRequirementFindQuery({
            filters: { ids: [TaxRequirementFixtures.any.id] },
          });
          queryBusMock.send.mockResolvedValueOnce(foundFixture);

          result =
            await taxRequirementManagementInputPort.findOne(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send a TaxRequirementFindQuery', () => {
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
        queryBusMock.send.mockResolvedValueOnce([TaxRequirementFixtures.any]);

        result = await taxRequirementManagementInputPort.update(
          TaxRequirementCommandFixtures.anyUpdate,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should send an UpdateTaxRequirementCommand', () => {
        expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
          TaxRequirementCommandFixtures.anyUpdate,
        );
      });

      it('should return the tax requirement', () => {
        expect(result).toStrictEqual(TaxRequirementFixtures.any);
      });
    });

    describe('when called, and the tax requirement was deleted meanwhile', () => {
      let thrown: unknown;

      beforeAll(async () => {
        queryBusMock.send.mockResolvedValueOnce([]);

        try {
          await taxRequirementManagementInputPort.update(
            TaxRequirementCommandFixtures.anyUpdate,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw a TaxRequirementNotFoundError', () => {
        expect(TaxRequirementNotFoundError.is(thrown)).toBe(true);
      });
    });
  });
});

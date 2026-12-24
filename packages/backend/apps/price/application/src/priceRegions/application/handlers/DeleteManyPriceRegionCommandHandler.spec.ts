import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { PriceRegionFixtures } from '../fixtures/PriceRegionFixtures.js';
import { DeleteManyPriceRegionCommand } from '../models/DeleteManyPriceRegionCommand.js';
import { PriceRegionFindQuery } from '../models/PriceRegionFindQuery.js';
import { PriceRegionNotFoundError } from '../models/PriceRegionNotFoundError.js';
import { type PriceRegionPersistenceOutputPort } from '../ports/PriceRegionPersistenceOutputPort.js';
import { DeleteManyPriceRegionCommandHandler } from './DeleteManyPriceRegionCommandHandler.js';

function buildCommandFixture(
  ids: readonly string[],
  storeId: string = PriceRegionFixtures.any.storeId,
): DeleteManyPriceRegionCommand {
  return new DeleteManyPriceRegionCommand({ ids, storeId });
}

describe(DeleteManyPriceRegionCommandHandler, () => {
  let priceRegionPersistenceOutputPortMock: Mocked<PriceRegionPersistenceOutputPort>;
  let deleteManyPriceRegionCommandHandler: DeleteManyPriceRegionCommandHandler;

  beforeAll(() => {
    priceRegionPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    deleteManyPriceRegionCommandHandler =
      new DeleteManyPriceRegionCommandHandler(
        priceRegionPersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having price regions of the store', () => {
      describe('when called', () => {
        let commandFixture: DeleteManyPriceRegionCommand;
        let result: unknown;

        beforeAll(async () => {
          commandFixture = buildCommandFixture([
            PriceRegionFixtures.any.id,
            PriceRegionFixtures.any.id.toUpperCase(),
          ]);

          priceRegionPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            PriceRegionFixtures.any,
          ]);

          result =
            await deleteManyPriceRegionCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceRegionPersistenceOutputPort.findMany() scoped to the store', () => {
          expect(
            priceRegionPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new PriceRegionFindQuery({
              filters: {
                ids: commandFixture.ids,
                storeIds: [commandFixture.storeId],
              },
            }),
          );
        });

        it('should call priceRegionPersistenceOutputPort.deleteMany()', () => {
          expect(
            priceRegionPersistenceOutputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having no identifiers', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await deleteManyPriceRegionCommandHandler.handle(
            buildCommandFixture([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call priceRegionPersistenceOutputPort', () => {
          expect(
            priceRegionPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
          expect(
            priceRegionPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe.each<[string, DeleteManyPriceRegionCommand]>([
      [
        'a store identifier that is not a UUID',
        buildCommandFixture([PriceRegionFixtures.any.id], 'not-a-uuid'),
      ],
      [
        'a price region identifier that is not a UUID',
        buildCommandFixture([PriceRegionFixtures.any.id, 'not-a-uuid']),
      ],
    ])(
      'having %s',
      (_: string, commandFixture: DeleteManyPriceRegionCommand) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            try {
              await deleteManyPriceRegionCommandHandler.handle(commandFixture);
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not call priceRegionPersistenceOutputPort', () => {
            expect(
              priceRegionPersistenceOutputPortMock.findMany,
            ).not.toHaveBeenCalled();
            expect(
              priceRegionPersistenceOutputPortMock.deleteMany,
            ).not.toHaveBeenCalled();
          });

          it('should throw a PriceRegionNotFoundError', () => {
            expect(result).toStrictEqual(new PriceRegionNotFoundError());
          });
        });
      },
    );

    describe('having an identifier of no price region of the store', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          priceRegionPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            PriceRegionFixtures.any,
          ]);

          try {
            await deleteManyPriceRegionCommandHandler.handle(
              buildCommandFixture([
                PriceRegionFixtures.any.id,
                '80000000-0000-4000-8000-000000000099',
              ]),
            );
          } catch (error: unknown) {
            result = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call priceRegionPersistenceOutputPort.deleteMany()', () => {
          expect(
            priceRegionPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should throw a PriceRegionNotFoundError', () => {
          expect(result).toStrictEqual(new PriceRegionNotFoundError());
        });
      });
    });
  });
});

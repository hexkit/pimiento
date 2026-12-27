import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.js';
import { DeleteManyTaxZoneCommand } from '../models/DeleteManyTaxZoneCommand.js';
import { TaxZoneFindQuery } from '../models/TaxZoneFindQuery.js';
import { TaxZoneNotFoundError } from '../models/TaxZoneNotFoundError.js';
import { type TaxZonePersistenceOutputPort } from '../ports/TaxZonePersistenceOutputPort.js';
import { DeleteManyTaxZoneCommandHandler } from './DeleteManyTaxZoneCommandHandler.js';

function buildCommandFixture(
  ids: readonly string[],
  storeId: string = TaxZoneFixtures.any.storeId,
): DeleteManyTaxZoneCommand {
  return new DeleteManyTaxZoneCommand({ ids, storeId });
}

describe(DeleteManyTaxZoneCommandHandler, () => {
  let taxZonePersistenceOutputPortMock: Mocked<TaxZonePersistenceOutputPort>;
  let deleteManyTaxZoneCommandHandler: DeleteManyTaxZoneCommandHandler;

  beforeAll(() => {
    taxZonePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    deleteManyTaxZoneCommandHandler = new DeleteManyTaxZoneCommandHandler(
      taxZonePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having tax zones of the store', () => {
      describe('when called', () => {
        let commandFixture: DeleteManyTaxZoneCommand;

        beforeAll(async () => {
          commandFixture = buildCommandFixture([
            TaxZoneFixtures.any.id,
            TaxZoneFixtures.any.id.toUpperCase(),
          ]);

          taxZonePersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            TaxZoneFixtures.any,
          ]);

          await deleteManyTaxZoneCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the tax zones in the store', () => {
          expect(
            taxZonePersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new TaxZoneFindQuery({
              filters: {
                ids: commandFixture.ids,
                storeIds: [commandFixture.storeId],
              },
            }),
          );
        });

        it('should call taxZonePersistenceOutputPort.deleteMany()', () => {
          expect(
            taxZonePersistenceOutputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });
      });
    });

    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await deleteManyTaxZoneCommandHandler.handle(buildCommandFixture([]));
        });

        it('should not call taxZonePersistenceOutputPort.deleteMany()', () => {
          expect(
            taxZonePersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe.each<[string, DeleteManyTaxZoneCommand]>([
      ['a malformed id', buildCommandFixture(['not-a-uuid'])],
      [
        'a malformed store id',
        buildCommandFixture([TaxZoneFixtures.any.id], 'not-a-uuid'),
      ],
      [
        'an id that is not of the store',
        buildCommandFixture([
          TaxZoneFixtures.any.id,
          'ffffffff-0000-4000-8000-000000000000',
        ]),
      ],
    ])('having %s', (_: string, commandFixture: DeleteManyTaxZoneCommand) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          taxZonePersistenceOutputPortMock.findMany.mockResolvedValue([
            TaxZoneFixtures.any,
          ]);

          try {
            await deleteManyTaxZoneCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should not call taxZonePersistenceOutputPort.deleteMany()', () => {
          expect(
            taxZonePersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should throw a TaxZoneNotFoundError', () => {
          expect(TaxZoneNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });
});

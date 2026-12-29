import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { TaxClassFixtures } from '../fixtures/TaxClassFixtures.js';
import { DeleteManyTaxClassCommand } from '../models/DeleteManyTaxClassCommand.js';
import { TaxClassFindQuery } from '../models/TaxClassFindQuery.js';
import { TaxClassInUseError } from '../models/TaxClassInUseError.js';
import { TaxClassNotFoundError } from '../models/TaxClassNotFoundError.js';
import { type TaxClassEventOutputPort } from '../ports/TaxClassEventOutputPort.js';
import { type TaxClassPersistenceOutputPort } from '../ports/TaxClassPersistenceOutputPort.js';
import { DeleteManyTaxClassCommandHandler } from './DeleteManyTaxClassCommandHandler.js';

function buildCommandFixture(
  ids: readonly string[],
  storeId: string = TaxClassFixtures.any.storeId,
): DeleteManyTaxClassCommand {
  return new DeleteManyTaxClassCommand({ ids, storeId });
}

describe(DeleteManyTaxClassCommandHandler, () => {
  let taxClassEventOutputPortMock: Mocked<TaxClassEventOutputPort>;
  let taxClassPersistenceOutputPortMock: Mocked<TaxClassPersistenceOutputPort>;
  let deleteManyTaxClassCommandHandler: DeleteManyTaxClassCommandHandler;

  beforeAll(() => {
    taxClassEventOutputPortMock = {
      publishCreated: vitest.fn(),
      publishDeleted: vitest.fn(),
    };
    taxClassPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    deleteManyTaxClassCommandHandler = new DeleteManyTaxClassCommandHandler(
      taxClassPersistenceOutputPortMock,
      taxClassEventOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having tax classes of the store', () => {
      describe('when called', () => {
        let commandFixture: DeleteManyTaxClassCommand;

        beforeAll(async () => {
          commandFixture = buildCommandFixture([
            TaxClassFixtures.any.id,
            TaxClassFixtures.any.id.toUpperCase(),
          ]);

          taxClassPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            TaxClassFixtures.any,
          ]);

          await deleteManyTaxClassCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the tax classes in the store', () => {
          expect(
            taxClassPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new TaxClassFindQuery({
              filters: {
                ids: commandFixture.ids,
                storeIds: [commandFixture.storeId],
              },
            }),
          );
        });

        it('should call taxClassPersistenceOutputPort.deleteMany()', () => {
          expect(
            taxClassPersistenceOutputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should publish each deleted tax class once, after the deletion', () => {
          expect(
            taxClassEventOutputPortMock.publishDeleted,
          ).toHaveBeenCalledExactlyOnceWith([TaxClassFixtures.any.id]);
          expect(
            taxClassEventOutputPortMock.publishDeleted,
          ).toHaveBeenCalledAfter(taxClassPersistenceOutputPortMock.deleteMany);
        });
      });

      describe('when called, and taxClassPersistenceOutputPort.deleteMany() rejects', () => {
        let thrown: unknown;

        beforeAll(async () => {
          taxClassPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            TaxClassFixtures.any,
          ]);
          taxClassPersistenceOutputPortMock.deleteMany.mockRejectedValueOnce(
            new TaxClassInUseError(),
          );

          try {
            await deleteManyTaxClassCommandHandler.handle(
              buildCommandFixture([TaxClassFixtures.any.id]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not publish anything', () => {
          expect(
            taxClassEventOutputPortMock.publishDeleted,
          ).not.toHaveBeenCalled();
        });

        it('should throw the TaxClassInUseError', () => {
          expect(TaxClassInUseError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await deleteManyTaxClassCommandHandler.handle(
            buildCommandFixture([]),
          );
        });

        it('should not call taxClassPersistenceOutputPort.deleteMany()', () => {
          expect(
            taxClassPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should not publish anything', () => {
          expect(
            taxClassEventOutputPortMock.publishDeleted,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe.each<[string, DeleteManyTaxClassCommand]>([
      ['a malformed id', buildCommandFixture(['not-a-uuid'])],
      [
        'a malformed store id',
        buildCommandFixture([TaxClassFixtures.any.id], 'not-a-uuid'),
      ],
      [
        'an id that is not of the store',
        buildCommandFixture([
          TaxClassFixtures.any.id,
          'ffffffff-0000-4000-8000-000000000000',
        ]),
      ],
    ])('having %s', (_: string, commandFixture: DeleteManyTaxClassCommand) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          taxClassPersistenceOutputPortMock.findMany.mockResolvedValue([
            TaxClassFixtures.any,
          ]);

          try {
            await deleteManyTaxClassCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should not call taxClassPersistenceOutputPort.deleteMany()', () => {
          expect(
            taxClassPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should not publish anything', () => {
          expect(
            taxClassEventOutputPortMock.publishDeleted,
          ).not.toHaveBeenCalled();
        });

        it('should throw a TaxClassNotFoundError', () => {
          expect(TaxClassNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });
});

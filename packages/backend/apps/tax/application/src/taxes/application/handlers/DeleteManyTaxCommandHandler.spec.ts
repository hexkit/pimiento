import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { DeleteManyTaxCommand } from '../models/DeleteManyTaxCommand.js';
import { TaxFindQuery } from '../models/TaxFindQuery.js';
import { TaxNotFoundError } from '../models/TaxNotFoundError.js';
import { type TaxPersistenceOutputPort } from '../ports/TaxPersistenceOutputPort.js';
import { DeleteManyTaxCommandHandler } from './DeleteManyTaxCommandHandler.js';

function buildCommandFixture(
  ids: readonly string[],
  storeId: string = TaxFixtures.any.storeId,
): DeleteManyTaxCommand {
  return new DeleteManyTaxCommand({ ids, storeId });
}

describe(DeleteManyTaxCommandHandler, () => {
  let taxPersistenceOutputPortMock: Mocked<TaxPersistenceOutputPort>;
  let deleteManyTaxCommandHandler: DeleteManyTaxCommandHandler;

  beforeAll(() => {
    taxPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    deleteManyTaxCommandHandler = new DeleteManyTaxCommandHandler(
      taxPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having taxes of the store', () => {
      describe('when called', () => {
        let commandFixture: DeleteManyTaxCommand;

        beforeAll(async () => {
          commandFixture = buildCommandFixture([
            TaxFixtures.any.id,
            TaxFixtures.any.id.toUpperCase(),
          ]);

          taxPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            TaxFixtures.any,
          ]);

          await deleteManyTaxCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the taxes in the store', () => {
          expect(
            taxPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new TaxFindQuery({
              filters: {
                ids: commandFixture.ids,
                storeIds: [commandFixture.storeId],
              },
            }),
          );
        });

        it('should call taxPersistenceOutputPort.deleteMany()', () => {
          expect(
            taxPersistenceOutputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });
      });
    });

    describe('having no ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await deleteManyTaxCommandHandler.handle(buildCommandFixture([]));
        });

        it('should not call taxPersistenceOutputPort.deleteMany()', () => {
          expect(
            taxPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe.each<[string, DeleteManyTaxCommand]>([
      ['a malformed id', buildCommandFixture(['not-a-uuid'])],
      [
        'a malformed store id',
        buildCommandFixture([TaxFixtures.any.id], 'not-a-uuid'),
      ],
      [
        'an id that is not of the store',
        buildCommandFixture([
          TaxFixtures.any.id,
          'ffffffff-0000-4000-8000-000000000000',
        ]),
      ],
    ])('having %s', (_: string, commandFixture: DeleteManyTaxCommand) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          taxPersistenceOutputPortMock.findMany.mockResolvedValue([
            TaxFixtures.any,
          ]);

          try {
            await deleteManyTaxCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.resetAllMocks();
        });

        it('should not call taxPersistenceOutputPort.deleteMany()', () => {
          expect(
            taxPersistenceOutputPortMock.deleteMany,
          ).not.toHaveBeenCalled();
        });

        it('should throw a TaxNotFoundError', () => {
          expect(TaxNotFoundError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
